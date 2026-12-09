"""A lesson's reply to a failed run (D380 to D382): the signals of the run, in one order,
and the reply picked for them.

A level whose own lessons reply carries `replies` (level.py, written by the page): the
starting code as the child is shown it, the level's own lessons, and every lesson before
it that holds replies, each reply with the signals it answers. Once a run of such a level
has ended without winning, `answer` reads the run and gives three things:

- `reply`: `{"lesson", "id", "page", "by"}`, the reply picked, `by` the signal that
  brought it;
- `reply_elsewhere`: the same for the reply that answers a member another object has,
  which the page shows where it answers the error with who has the member (D378);
- `failure`: what the run failed on: `<lesson>/<id>` with a reply, `own:<family>:<value>`
  where the game's own sentence for an error or a told word is the answer, `none` where
  nothing answers.

A signal is `family:value`. The families, in the order they are read: `new` (the ten
checks below but the last), `error` (the kind of the error's explanation), `told` and
`word` (the key of a word the scene told, which stopped the wizard or did not), `blocked`
(the first reason the wizard could not act), `noted` (an event that says something went
unheard or the wrong way), `status` (too many steps, caught), `advice` (D349), `goal` (a
goal unmet that is no bonus), `bump` (what the wizard walked into) and `late` (the program
left as given). A reply's signal with a `*` holds in its lesson's levels and in every
level after them; without, in its lesson's levels alone.

The ten checks (D382, D389), asked in this order: an empty program; a name the level
gives written alone, in a run that ended on no error; a spell's name said; a word with
other capitals than the level's; a word written without quotes; a line that gives a name
and that Python cannot read; a find asked a word that is no kind of thing nor of actor; a
spell cast where it does nothing, with the spell; a closed door with no seal walked into
before it heard its word; the program as the level gave it, comments aside, with whether
the given program holds comments. The first five read the program's tree and say nothing
of a program that does not parse; the sixth reads the error's line as written.
"""

import ast
import io
import re
import tokenize
from dataclasses import dataclass
from typing import Any

from .level import ACTOR_KINDS, THING_KINDS, LessonReplies, Level, Replies, ReplySpec
from .world import SPELLS, World

#: The runs a reply answers: they ended and did not win; a run stopped by the child
#: is not one.
FAILED = ("incomplete", "error", "too_many_ticks", "caught")
#: The events of the `noted` family, in the alphabet's order.
NOTED = ("held", "puzzled", "spark", "unheard", "wrong_way")
#: The words a line that gives a name does not begin with: a condition's `=` is no name.
_STATEMENTS = re.compile(r"^\s*(if|elif|while|for|def|class|return)\b")
#: What the `=` of a line that gives a name stands before.
_BEFORE_ASSIGNMENT = re.compile(r"[(\"'#]")
#: The families read first: what stopped the program.
_STOPPED = ("new", "error", "told")
#: Then what the wizard could not do and what was noted.
_CLOSE = ("blocked", "word", "noted", "status", "advice")
#: Then the goals unmet and the bumps.
_FAR = ("goal", "bump")
#: The member another object has, by the kind of the error's explanation (D378).
_ELSEWHERE = {
    "unknown_action": "error:method_elsewhere",
    "no_attribute": "error:attribute_elsewhere",
}


@dataclass(frozen=True)
class Answer:
    """What a failed run is answered with (D380): the reply, the reply for a member
    another object has, and what the run failed on."""

    reply: dict[str, Any] | None
    elsewhere: dict[str, Any] | None
    failure: str


def _tree(code: str) -> ast.Module | None:
    try:
        return ast.parse(code)
    except (SyntaxError, ValueError):
        return None


def _words(tree: ast.AST) -> list[tuple[str, ast.expr]]:
    """Each word of the program: the first argument of a call of `.say(…)` or `.cast(…)`,
    whoever it is asked of, with the method."""
    return [
        (node.func.attr, node.args[0])
        for node in ast.walk(tree)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Attribute)
        and node.func.attr in ("say", "cast")
        and node.args
    ]


def _text(word: ast.expr) -> str | None:
    return word.value if isinstance(word, ast.Constant) and isinstance(word.value, str) else None


def _bound(tree: ast.AST) -> set[str]:
    """Every name the program gives a value to: an assignment's, a `for`'s, a
    parameter's, a function's or a class's, an import's."""
    found: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            found.add(node.id)
        elif isinstance(node, ast.arg):
            found.add(node.arg)
        elif isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef):
            found.add(node.name)
        elif isinstance(node, ast.alias):
            found.add((node.asname or node.name).split(".")[0])
    return found


def _level_words(level: Level) -> set[str]:
    """The level's words: its spells, its words and its doors' passwords."""
    passwords = {thing.password for thing in level.things if thing.password is not None}
    return {*level.spells, *level.words, *passwords}


def _code_lines(code: str) -> tuple[list[str], bool] | None:
    """A program's lines of code, its comments taken out by tokenize, its empty lines
    dropped and the spaces at each line's end taken off; and whether it holds a comment.
    None for a program that does not tokenize."""
    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(code).readline))
    except (tokenize.TokenError, SyntaxError):
        return None
    lines = code.split("\n")
    commented = False
    for token in tokens:
        if token.type == tokenize.COMMENT:
            commented = True
            row, column = token.start
            lines[row - 1] = lines[row - 1][:column]
    return [line.rstrip() for line in lines if line.strip()], commented


def given_unchanged(code: str, given: str) -> str | None:
    """`notes` or `plain` when the program's lines of code are the given program's, as
    the given program holds a comment or none; None otherwise, and for an empty program
    or one of the two that does not tokenize."""
    mine, theirs = _code_lines(code), _code_lines(given)
    if mine is None or theirs is None or not mine[0] or mine[0] != theirs[0]:
        return None
    return "notes" if theirs[1] else "plain"


def checks(level: Level, code: str, world: World, error: dict[str, Any] | None) -> list[str]:
    """Which of the ten checks of D382 and D389 hold for the run, in their order, but the
    program left as given; a spell cast where it does nothing once for each such spell, in
    the run's order, as `cast_nothing.<spell>`."""
    found: list[str] = []
    tree = _tree(code)
    if tree is not None:
        words = _words(tree)
        texts = [(method, _text(word)) for method, word in words]
        # The names the level gives, and those the program gives a value to.
        given = {"wizard", *level.ids()}
        bound = _bound(tree)
        if not tree.body:
            found.append("empty_program")
        if error is None and any(
            isinstance(node, ast.Expr)
            and isinstance(node.value, ast.Name)
            and node.value.id in given
            and node.value.id not in bound
            for node in ast.walk(tree)
        ):
            found.append("bare_object")
        if any(method == "say" and text in SPELLS for method, text in texts):
            found.append("spell_said")
        known = _level_words(level)
        folded = {word.casefold() for word in known}
        if any(
            text is not None and text not in known and text.casefold() in folded
            for _, text in texts
        ):
            found.append("word_capitals")
        if any(
            isinstance(word, ast.Name) and word.id not in bound and word.id not in given
            for _, word in words
        ):
            found.append("bare_word")
    if error is not None and _unreadable_assignment(code, error):
        found.append("unreadable_assignment")
    kinds = {*THING_KINDS, *ACTOR_KINDS}
    if any(isinstance(find.asked, str) and find.asked not in kinds for find in world.finds):
        found.append("find_unknown_word")
    cast = [
        event.data["spell"]
        for event in world.events
        if event.kind == "cast" and event.actor == "wizard" and event.data.get("nothing")
    ]
    found.extend(f"cast_nothing.{spell}" for spell in dict.fromkeys(cast))
    if any(e.kind == "bump" and e.data.get("wants") == "word" for e in world.events) and not any(
        e.kind == "unheard" for e in world.events
    ):
        found.append("door_wants_word")
    return found


def _unreadable_assignment(code: str, error: dict[str, Any]) -> bool:
    """The run ended on a syntax error whose line, as written, holds an `=` before any
    bracket, quote and comment, and begins with no word of a statement."""
    explanation = error.get("explanation") or {}
    line = error.get("line")
    lines = code.split("\n")
    if (
        explanation.get("kind") != "syntax"
        or not isinstance(line, int)
        or not 0 < line <= len(lines)
    ):
        return False
    text = lines[line - 1]
    return "=" in _BEFORE_ASSIGNMENT.split(text, 1)[0] and not _STATEMENTS.match(text)


def signals(
    level: Level,
    code: str,
    world: World,
    status: str,
    error: dict[str, Any] | None,
    goals: list[Any],
    advice: list[dict[str, Any]],
) -> list[str]:
    """The run's signals, `family:value`, in the order of D381."""
    replies = level.replies
    found = [f"new:{check}" for check in checks(level, code, world, error)]
    events = world.events
    kind = None
    if error is not None:
        kind = (error.get("explanation") or {}).get("kind") or "other"
    told = list(dict.fromkeys(str(e.data.get("key")) for e in events if e.kind == "told"))
    reasons = [str(e.data.get("reason")) for e in events if e.kind == "blocked"]
    if kind is not None and kind not in told:
        found.append(f"error:{kind}")
    found.extend(f"told:{key}" if key == kind or key in reasons else f"word:{key}" for key in told)
    blocked = next((reason for reason in reasons if reason not in told), None)
    if blocked is not None:
        found.append(f"blocked:{blocked}")
    noted = {e.kind for e in events}
    found.extend(f"noted:{one}" for one in NOTED if one in noted)
    if status in ("too_many_ticks", "caught"):
        found.append(f"status:{status}")
    found.extend(f"advice:{one['kind']}" for one in advice)
    unmet: list[str] = []
    for spec, result in zip(level.goals, goals, strict=False):
        if spec.bonus or (result.met and not result.failed):
            continue
        value = spec.kind
        if value == "collect" and _found_its_thing(spec.params, world):
            value = "collect.found"
        unmet.append(value)
    found.extend(f"goal:{value}" for value in dict.fromkeys(unmet))
    bumps = [str(e.data.get("by") or e.data.get("kind")) for e in events if e.kind == "bump"]
    found.extend(f"bump:{by}" for by in dict.fromkeys(bumps))
    late = given_unchanged(code, replies.given) if replies is not None else None
    if late is not None:
        found.append(f"late:given_unchanged.{late}")
    return found


def _found_its_thing(params: dict[str, Any], world: World) -> bool:
    """Whether a find of the run gave the thing a `collect` goal names, or a thing of the
    kind it asks."""
    wanted_id, wanted_kind = params.get("id"), params.get("of")
    return any(
        (wanted_id is not None and getattr(given, "name", None) == wanted_id)
        or (wanted_kind is not None and getattr(given, "kind", None) == wanted_kind)
        for find in world.finds
        for given in find.gave
    )


def _family(signal: str) -> str:
    return signal.split(":", 1)[0]


class _Lookup:
    """Where a signal's reply is looked for: the level's own lessons first, in their
    order, each lesson's replies in theirs; then the lessons before them, the nearest
    first, their signals with a `*` alone."""

    def __init__(self, replies: Replies) -> None:
        by_id = {entry.lesson: entry for entry in replies.lessons}
        self.own = [by_id[lesson] for lesson in replies.own if lesson in by_id]
        self.before = [
            entry for entry in reversed(replies.lessons) if entry.lesson not in replies.own
        ]

    def find(self, signal: str, own: bool = True, before: bool = True) -> dict[str, Any] | None:
        asked = f"told:{signal.split(':', 1)[1]}" if _family(signal) == "word" else signal
        if own:
            for entry in self.own:
                for reply in entry.replies:
                    if asked in reply.when or f"{asked}*" in reply.when:
                        return _said(entry, reply, signal)
        if before:
            for entry in self.before:
                for reply in entry.replies:
                    if f"{asked}*" in reply.when:
                        return _said(entry, reply, signal)
        return None


def _said(entry: LessonReplies, reply: ReplySpec, signal: str) -> dict[str, Any]:
    return {"lesson": entry.lesson, "id": reply.id, "page": reply.page, "by": signal}


def choose(replies: Replies, found: list[str], error_kind: str | None = None) -> Answer:
    """The reply for a run's signals, the reply for a member another object has, and what
    the run failed on (D381)."""
    look = _Lookup(replies)
    reply = None
    stopped = None
    for signal in found:
        if _family(signal) not in _STOPPED:
            continue
        reply = look.find(signal)
        if reply is not None:
            break
        if _family(signal) != "new" and stopped is None:
            stopped = signal
    if reply is None and stopped is None:
        close = [signal for signal in found if _family(signal) in _CLOSE]
        far = [signal for signal in found if _family(signal) in _FAR]
        late = [signal for signal in found if _family(signal) == "late"]
        for some, own, before in (
            (close, True, True),
            (far, True, False),
            (far, False, True),
            (late, True, True),
        ):
            reply = next(
                (hit for signal in some if (hit := look.find(signal, own, before)) is not None),
                None,
            )
            if reply is not None:
                break
    elsewhere = None
    member = _ELSEWHERE.get(error_kind or "")
    if member is not None and not (reply is not None and _family(reply["by"]) == "new"):
        elsewhere = look.find(member)
    if reply is not None:
        failure = f"{reply['lesson']}/{reply['id']}"
    elif stopped is not None:
        failure = f"own:{stopped}"
    else:
        failure = "none"
    return Answer(reply, elsewhere, failure)


def answer(
    level: Level,
    code: str,
    world: World,
    status: str,
    error: dict[str, Any] | None,
    goals: list[Any],
    advice: list[dict[str, Any]],
) -> Answer | None:
    """The answer to a run of a level that carries replies and ended without winning;
    None for any other run."""
    if level.replies is None or status not in FAILED:
        return None
    found = signals(level, code, world, status, error, goals, advice)
    kind = (error.get("explanation") or {}).get("kind") if error is not None else None
    return choose(level.replies, found, kind)
