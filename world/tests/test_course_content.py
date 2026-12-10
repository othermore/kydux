"""The course in content/ holds together (D32, D33, D41): its chapters name items
that exist, every lesson is in every language with the same pages and no HTML,
every story is staged on its scene and said in every language (D74), what
a lesson explains is taught by the level after it, its Try it runs there, and in a
chapter with lessons, a level teaches nothing a lesson before it has not explained."""

import ast
import io
import json
import re
import tokenize
from pathlib import Path

import pytest
from kydux_world.level import Level
from kydux_world.run import run_code
from wizard_words import for_wizard

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "content"
LANGUAGES = sorted(p.stem for p in (ROOT / "i18n").glob("*.json"))
CHAPTERS = sorted(p for p in (CONTENT / "chapters").iterdir() if (p / "chapter.json").is_file())
LESSONS = sorted(p for p in (CONTENT / "lessons").iterdir() if (p / "lesson.json").is_file())
STORIES = sorted(p for p in (CONTENT / "stories").glob("*") if (p / "story.json").is_file())
#: The concepts a lesson may teach, beside the API's names (D60): Python's words and
#: signs.
CONCEPTS = {
    "arguments",
    "arithmetic",
    "attributes",
    "class",
    "comments",
    "def",
    "def_arguments",
    "else",
    "equal",
    "for_each",
    "for_range",
    "if",
    "inherit",
    "init",
    "len",
    "less_greater",
    "lists",
    "methods",
    "not",
    "print",
    "strings",
    "variables",
    "while",
}
#: A block to try, under any of the four fences a page's test is said on (D354).
TRY = re.compile(r"```python try(?: change| rename(?: error)?)?\n(.*?)```", re.S)
FENCED = re.compile(r"```.*?```", re.S)
INLINE = re.compile(r"`[^`\n]*`")
HTML = re.compile(r"<[A-Za-z!/]")


def chapter(path: Path) -> dict:
    return json.loads((path / "chapter.json").read_text(encoding="utf-8"))


def course() -> list[str]:
    return [item for path in CHAPTERS for item in chapter(path)["items"]]


def pages(markdown: str) -> list[str]:
    return [page for page in re.split(r"^---$", markdown, flags=re.M) if page.strip()]


def level_after(item: str) -> Path | None:
    """The level the course reaches first after `item`."""
    items = course()
    for later in items[items.index(item) + 1 :]:
        kind, _, item_id = later.partition(":")
        if kind == "level":
            return CONTENT / "levels" / item_id
    return None


def test_there_is_a_course():
    assert CHAPTERS and course()


@pytest.mark.parametrize("path", CHAPTERS, ids=lambda p: p.name)
def test_a_chapter_s_id_is_its_directory_and_its_items_exist(path):
    data = chapter(path)
    assert data["id"] == path.name
    for item in data["items"]:
        kind, _, item_id = item.partition(":")
        assert kind in ("story", "lesson", "level"), item
        folder = CONTENT / ("stories" if kind == "story" else f"{kind}s") / item_id
        assert (folder / f"{kind}.json").is_file(), f"{item} names nothing in content/"


def test_every_item_is_in_the_course_once():
    items = course()
    assert len(items) == len(set(items))
    for path in LESSONS:
        assert f"lesson:{path.name}" in items, f"the lesson {path.name} is in no chapter"
    for path in STORIES:
        story = json.loads((path / "story.json").read_text(encoding="utf-8"))
        assert story["id"] == path.name
        # The game's opening comes before the course (D61); every other story is in it.
        if not story.get("opening"):
            assert f"story:{path.name}" in items, f"the story {path.name} is in no chapter"
    for path in sorted((CONTENT / "levels").iterdir()):
        if (path / "level.json").is_file():
            assert f"level:{path.name}" in items, f"the level {path.name} is in no chapter"


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_is_in_every_language_with_the_same_pages(path):
    counts = {}
    for lang in LANGUAGES:
        markdown = path / f"{lang}.md"
        assert markdown.is_file(), f"{path.name} lacks {lang}.md"
        text = markdown.read_text(encoding="utf-8")
        counts[lang] = len(pages(text))
        assert re.match(r"#\s+\S", text), f"{path.name}/{lang}.md does not open with its title"
        for page in pages(text):
            assert len(TRY.findall(page)) <= 1, f"{path.name}/{lang}.md: a page has two blocks"
    assert len(set(counts.values())) == 1, f"{path.name}: pages differ, {counts}"


@pytest.mark.parametrize(
    ("path", "lang"),
    [(p, lang) for p in LESSONS for lang in LANGUAGES],
    ids=lambda v: v.name if isinstance(v, Path) else v,
)
def test_a_lesson_has_no_html(path, lang):
    text = (path / f"{lang}.md").read_text(encoding="utf-8")
    prose = INLINE.sub("", FENCED.sub("", text))
    assert not HTML.search(prose), f"{path.name}/{lang}.md has HTML in it"


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_what_a_lesson_explains_the_level_after_it_teaches(path):
    teaches = json.loads((path / "lesson.json").read_text(encoding="utf-8"))["teaches"]
    level = level_after(f"lesson:{path.name}")
    assert level is not None, f"no level comes after {path.name}"
    api = Level.from_directory(level).api
    names = [name for name in teaches if not name.startswith("concept:")]
    missing = [name for name in names if name not in api]
    assert not missing, f"{level.name} does not teach {missing}"


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_s_concepts_are_ones_the_game_knows(path):
    """A concept a lesson teaches (D60) is one the notebook and the checks follow."""
    teaches = json.loads((path / "lesson.json").read_text(encoding="utf-8"))["teaches"]
    concepts = [name.split(":", 1)[1] for name in teaches if name.startswith("concept:")]
    assert set(concepts) <= CONCEPTS, f"{path.name} teaches {set(concepts) - CONCEPTS}"


@pytest.mark.parametrize(
    ("path", "lang", "gender"),
    [(p, lang, gender) for p in LESSONS for lang in LANGUAGES for gender in ("girl", "boy")],
    ids=lambda v: v.name if isinstance(v, Path) else v,
)
def test_a_lesson_s_blocks_run_in_the_level_after_it(path, lang, gender):
    """Each block of a lesson runs on its page, in the world of the level after it (D142),
    its short form's too (D379)."""
    text = for_wizard((path / f"{lang}.md").read_text(encoding="utf-8"), gender)
    short = path / f"short.{lang}.md"
    if short.is_file():
        text += "\n" + for_wizard(short.read_text(encoding="utf-8"), gender)
    found = TRY.findall(text)
    if not found:
        return
    level = level_after(f"lesson:{path.name}")
    lesson = json.loads((path / "lesson.json").read_text(encoding="utf-8"))
    for code in found:
        result = run_code(Level.from_directory(level), code)
        if lesson.get("try") == "error":
            # The block ends in the error it is about, and in no other (D272).
            assert result.status == "error", f"{path.name}'s block ends in no error"
            kind = (result.error.explanation or {}).get("kind")
            assert kind == lesson["error"], f"{path.name}'s block ends in {kind}"
            continue
        assert result.status != "error", result.error
        stumbles = [e for e in result.events if e.kind in ("bump", "blocked")]
        if lesson.get("try") == "refused":
            # A lesson on where an action works shows it refused where it does not (D84).
            assert stumbles, f"{path.name}'s example is refused nothing in {level.name}"
            continue
        # The example is the level's own: it bumps into nothing and is refused nothing.
        assert not stumbles, f"{path.name}'s example stumbles in {level.name}: {stumbles[0].data}"


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_s_try_says_how_its_block_runs_and_only_a_block_has_one(path):
    """`try` says how a lesson's block runs (refused, D84; or ending in the error it
    shows, `error`, with the error's kind, D272); a lesson with nothing worth trying has
    no block and no `try` (D173)."""
    lesson = json.loads((path / "lesson.json").read_text(encoding="utf-8"))
    blocks = {
        lang: TRY.findall((path / f"{lang}.md").read_text(encoding="utf-8")) for lang in LANGUAGES
    }
    if "try" in lesson:
        assert lesson["try"] in ("refused", "error"), f"{path.name}: try is refused or error"
        assert all(blocks.values()), f"{path.name} says how its block runs and has none"
    assert ("error" in lesson) == (lesson.get("try") == "error"), f"{path.name}'s error"


#: The lessons with nothing worth trying, and so no block, with their pages (D173, D174).
NOTHING_TO_TRY = {
    "the-right-place": 2,
    "words": 2,
    "things-to-carry": 1,
    "your-first-spell": 2,
    "each-thing-its-methods": 3,
    "giving-things": 3,
    "keys-and-doors": 2,
    "fendra": 2,
    "the-cells": 3,
    "waiting": 1,
    "while": 2,
    "kirra-and-osto": 2,
    "the-portal": 2,
    "drevo": 1,
}


@pytest.mark.parametrize(("lesson", "count"), sorted(NOTHING_TO_TRY.items()))
def test_a_lesson_with_nothing_to_try_has_no_block_and_goes_on_to_its_level(lesson, count):
    """D173, D174: a lesson whose block would only walk, cast or pick up keeps its pages
    of words, no block, and its last button leads to the level after it."""
    path = CONTENT / "lessons" / lesson
    for lang in LANGUAGES:
        text = (path / f"{lang}.md").read_text(encoding="utf-8")
        assert len(pages(text)) == count and not TRY.findall(text), lang
    items = course()
    assert items[items.index(f"lesson:{lesson}") + 1].startswith("level:")


#: What each block of the lesson less-or-greater prints, by language, as its pages say
#: (D212): the four answers; the broom to the left; left by three.
LESS_OR_GREATER_PRINTS = {
    "es": ["True\nFalse\nTrue\nFalse\n", "True\n", "izquierda 3\n"],
    "en": ["True\nFalse\nTrue\nFalse\n", "True\n", "left 3\n"],
}


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_lesson_less_or_greater_s_blocks_print_what_its_pages_say(lang):
    path = CONTENT / "lessons" / "less-or-greater"
    blocks = TRY.findall(for_wizard((path / f"{lang}.md").read_text(encoding="utf-8"), "girl"))
    level = Level.from_directory(level_after("lesson:less-or-greater"))
    assert [run_code(level, code).stdout for code in blocks] == LESS_OR_GREATER_PRINTS[lang]


def compared(code: str) -> set[str]:
    """The comparisons by size and the calls of abs, min and max in a program (D212)."""
    tree = ast.parse(code)
    signs = {
        type(op).__name__
        for node in ast.walk(tree)
        if isinstance(node, ast.Compare)
        for op in node.ops
    }
    calls = {
        node.func.id
        for node in ast.walk(tree)
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
    }
    return (signs & {"Lt", "Gt", "LtE", "GtE", "NotEq"}) | (calls & {"abs", "min", "max"})


def taught_code(item: str) -> list[tuple[str, str]]:
    """The code an item of the course shows the child or solves with: a level's solution,
    its other solutions and its starting code in each language, filled in as the page
    fills it (D266); a lesson's blocks."""
    kind, _, item_id = item.partition(":")
    if kind == "lesson":
        path = CONTENT / "lessons" / item_id
        return [
            (f"{item} {lang}", code)
            for lang in LANGUAGES
            for code in TRY.findall((path / f"{lang}.md").read_text(encoding="utf-8"))
        ]
    if kind != "level":
        return []
    path = CONTENT / "levels" / item_id
    found = [(f"{item} solution", (path / "solution.py").read_text(encoding="utf-8"))]
    found += [
        (f"{item} {other.name}", other.read_text(encoding="utf-8"))
        for other in path.glob("solutions/*.py")
    ]
    for lang in LANGUAGES:
        text = json.loads((path / f"text.{lang}.json").read_text(encoding="utf-8"))
        code = for_wizard(text.get("starting_code") or "", "girl", lang=lang)
        found.append((f"{item} starting code {lang}", code))
    return found


def test_the_course_compares_by_size_only_with_less_and_greater_and_after_their_lesson():
    """D212: `<` and `>` come with the lesson less-or-greater and not before it; `<=`,
    `>=`, `!=`, `abs`, `min` and `max` in no lesson and no level."""
    items = course()
    lesson = items.index("lesson:less-or-greater")
    for index, item in enumerate(items):
        for where, code in taught_code(item):
            found = compared(code)
            assert found <= {"Lt", "Gt"}, f"{where}: {sorted(found)}"
            assert index >= lesson or not found, f"{where} compares before its lesson"


@pytest.mark.parametrize("path", CHAPTERS, ids=lambda p: p.name)
def test_a_level_teaches_only_what_a_lesson_before_it_explained(path):
    """In a chapter that has lessons (D41), every name a level teaches was explained
    by a lesson before it in the course, or taught by a level before it, a method of
    the familiar's by the level whose class may have it, a plate's position by a
    thing's (D299). A chapter
    with no lesson yet holds levels to be given their lessons in its own sprint."""
    if not any(item.startswith("lesson:") for item in chapter(path)["items"]):
        return
    explained: set[str] = set()
    for item in course():
        kind, _, item_id = item.partition(":")
        if kind == "lesson":
            lesson = json.loads((CONTENT / "lessons" / item_id / "lesson.json").read_text())
            explained.update(lesson["teaches"])
            continue
        if kind != "level":
            continue
        level = Level.from_directory(CONTENT / "levels" / item_id)
        api = list(level.api)
        if item in chapter(path)["items"]:
            # A plate's position is a thing's position (D153), told of a plate by the
            # level that teaches it, in its starting code (D299).
            unexplained = [
                name
                for name in api
                if name not in explained
                and not (name == "plate.position" and "thing.position" in explained)
            ]
            assert not unexplained, f"{item_id} teaches {unexplained}, which no lesson explained"
        explained.update(api)
        # A method the level lets the child write in a familiar's class is the child's
        # own from then on, taught by the level that asks for it (D267, D269).
        if level.familiar is not None:
            explained.update(f"familiar.{m}" for m in level.familiar.methods if m != "__init__")


@pytest.mark.parametrize("path", STORIES, ids=lambda p: p.name)
def test_a_story_is_staged_on_its_scene_and_said_in_every_language(path):
    """A story (D74) is a staging that fits its scene, and in every language its
    title and one text for each step, with no HTML."""
    from kydux_world.level import read_scene, story_on_scenes

    story = json.loads((path / "story.json").read_text(encoding="utf-8"))
    figures = json.loads(
        (CONTENT / "art" / "figures" / "figures.json").read_text(encoding="utf-8")
    )
    sitters = frozenset(name for name, sheet in figures["sheets"].items() if "sit" in sheet)
    story_on_scenes(
        story, lambda scene: read_scene(CONTENT / "scenes", scene, story["id"]), sitters
    )
    for lang in LANGUAGES:
        text = json.loads((path / f"text.{lang}.json").read_text(encoding="utf-8"))
        assert text.get("title"), f"{path.name}/text.{lang}.json has no title"
        steps = text.get("steps", [])
        assert len(steps) == len(story["steps"]), (
            f"{path.name}/text.{lang}.json: not a text a step"
        )
        for said in steps:
            assert isinstance(said, str) and said.strip(), (
                f"{path.name}/text.{lang}.json: a step unsaid"
            )
            assert not HTML.search(INLINE.sub("", said)), f"{path.name}/text.{lang}.json has HTML"


def rewritten(chapter_path: Path) -> bool:
    """A chapter in the shape of the owner's UAT (D56, D62): it opens with a story.
    The chapters not yet rewritten are held to it in their own sprint."""
    items = chapter(chapter_path)["items"]
    return bool(items) and items[0].startswith("story:")


def concepts_used(code: str) -> set[str]:
    """The concepts a piece of code needs known (D60, D256): a comment, an action given
    something in its parentheses, a string, print, len, a function of its own (def) and
    its arguments; a variable given a value, a sum or a subtraction, a comparison by
    `==` or by `<` and `>`, `not`, an `if` and its `else`, a `for` over a `range` or
    over anything else, a `while`, and a list in square brackets or an index; a class, an
    attribute of a name given a value, an `__init__` in a class, a class whose parent the
    code describes too (the world's `Familiar`, written from the first familiar on, is
    what inheriting explains, D272), and a function in a class that is not `__init__`."""
    import ast
    import io
    import tokenize

    used = set()
    tokens = tokenize.generate_tokens(io.StringIO(code).readline)
    if any(token.type == tokenize.COMMENT for token in tokens):
        used.add("comments")
    tree = ast.parse(code)
    described = {node.name for node in ast.walk(tree) if isinstance(node, ast.ClassDef)}
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef):
            used.add("class")
            parents = [b.id for b in node.bases if isinstance(b, ast.Name)]
            if any(p != "Familiar" or p in described for p in parents) or len(parents) < len(
                node.bases
            ):
                used.add("inherit")
            for inner in node.body:
                if isinstance(inner, ast.FunctionDef):
                    used.add("init" if inner.name == "__init__" else "methods")
        if isinstance(node, (ast.Assign, ast.AnnAssign)):
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            if any(
                isinstance(target, ast.Attribute) and isinstance(target.value, ast.Name)
                for target in targets
            ):
                used.add("attributes")
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute) and (node.args or node.keywords):
                used.add("arguments")
            if isinstance(node.func, ast.Name) and node.func.id in ("print", "len"):
                used.add(node.func.id)
        if isinstance(node, ast.FunctionDef):
            used.add("def")
            if node.args.args:
                used.add("def_arguments")
        if isinstance(node, ast.Constant) and isinstance(node.value, str):
            used.add("strings")
        if isinstance(node, (ast.Assign, ast.AnnAssign)):
            used.add("variables")
        if isinstance(node, ast.AugAssign):
            used |= {"variables", "arithmetic"}
        if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub)):
            used.add("arithmetic")
        if isinstance(node, ast.Compare):
            for op in node.ops:
                if isinstance(op, (ast.Eq, ast.NotEq)):
                    used.add("equal")
                if isinstance(op, (ast.Lt, ast.Gt, ast.LtE, ast.GtE)):
                    used.add("less_greater")
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.Not):
            used.add("not")
        if isinstance(node, (ast.If, ast.IfExp)):
            used.add("if")
            if node.orelse:
                used.add("else")
        if isinstance(node, ast.For):
            ranged = (
                isinstance(node.iter, ast.Call) and getattr(node.iter.func, "id", None) == "range"
            )
            used.add("for_range" if ranged else "for_each")
        if isinstance(node, ast.While):
            used.add("while")
        if isinstance(node, (ast.List, ast.Subscript)):
            used.add("lists")
    return used


def levels_with_concepts() -> list[tuple[Path, str, set[str]]]:
    """Every level of a rewritten chapter, with the concepts known on reaching it."""
    found, known = [], set()
    for path in CHAPTERS:
        for item in chapter(path)["items"]:
            kind, _, item_id = item.partition(":")
            if kind == "lesson":
                lesson = json.loads((CONTENT / "lessons" / item_id / "lesson.json").read_text())
                taught = lesson["teaches"]
                known |= {n.split(":", 1)[1] for n in taught if n.startswith("concept:")}
            elif kind == "level" and rewritten(path):
                found.append((CONTENT / "levels" / item_id, item, set(known)))
    return found


@pytest.mark.parametrize(
    ("directory", "item", "known"), levels_with_concepts(), ids=lambda v: getattr(v, "name", "")
)
def test_a_level_s_code_needs_only_the_concepts_taught_before_it(directory, item, known):
    """A level's starting code and solution use no comment, argument, string, print,
    len, function of their own (def) or arguments of one that a lesson before it has
    not explained (D60)."""
    codes = {"solution": (directory / "solution.py").read_text(encoding="utf-8")}
    for lang in LANGUAGES:
        text = json.loads((directory / f"text.{lang}.json").read_text(encoding="utf-8"))
        for gender in ("girl", "boy"):
            codes[f"starting code, {lang}"] = for_wizard(text["starting_code"], gender)
    for where, code in codes.items():
        unknown = concepts_used(code) - known
        assert not unknown, f"{item}'s {where} uses {sorted(unknown)} before a lesson explains it"


def lessons_with_concepts() -> list[tuple[Path, set[str]]]:
    """Every lesson of the course, with the concepts known once it is read, its own
    among them."""
    found, known = [], set()
    for path in CHAPTERS:
        for item in chapter(path)["items"]:
            kind, _, item_id = item.partition(":")
            if kind == "lesson":
                lesson = json.loads((CONTENT / "lessons" / item_id / "lesson.json").read_text())
                taught = lesson["teaches"]
                known |= {n.split(":", 1)[1] for n in taught if n.startswith("concept:")}
                found.append((CONTENT / "lessons" / item_id, set(known)))
    return found


BLOCK = re.compile(r"```python(?: try(?: change| rename(?: error)?)?)?\n(.*?)```", re.S)


@pytest.mark.parametrize(
    ("path", "known"), lessons_with_concepts(), ids=lambda v: getattr(v, "name", "")
)
def test_a_lesson_s_blocks_need_only_the_concepts_taught_up_to_it(path, known):
    """Every block of a lesson that is whole Python uses nothing a lesson up to it, this
    one among them, has not marked (D256), its short form's too (D379); a line shown alone
    that is no whole program is passed over."""
    for lang in LANGUAGES:
        for gender in ("girl", "boy"):
            text = for_wizard((path / f"{lang}.md").read_text(encoding="utf-8"), gender)
            short = path / f"short.{lang}.md"
            if short.is_file():
                text += "\n" + for_wizard(short.read_text(encoding="utf-8"), gender)
            for block in BLOCK.findall(text):
                try:
                    unknown = concepts_used(block) - known
                except SyntaxError:
                    continue
                assert not unknown, f"{path.name}/{lang}.md: a block uses {sorted(unknown)}"


def taught_once_marked() -> dict[str, set[str]]:
    """For each concept, the concepts known once the lesson that marks it is read."""
    known_at = {}
    for _path, known in lessons_with_concepts():
        for concept in known:
            known_at.setdefault(concept, set(known))
    return known_at


#: The concepts with no entry on the notebook's page of Python (D256): an argument is
#: said with each action; a comment, a string and `print` are on the screen in the
#: programs; `len` is said in the list's entry.
OFF_THE_PAGE = {"arguments", "comments", "len", "print", "strings"}
#: The page's entries that go with another's concept (D272): an object with the class,
#: `self` with `__init__`.
WITH = {"object": "class", "self": "init"}


def test_the_page_of_python_has_a_line_and_an_example_for_each_concept_it_shows():
    """D256: notebook_python holds every concept but those off the page; each example, in
    every language, is whole Python with as many lines in each, and needs only what is
    known once the lesson that marks its concept has been read."""
    import ast

    pages = {
        lang: json.loads((ROOT / "i18n" / f"{lang}.json").read_text(encoding="utf-8"))[
            "notebook_python"
        ]
        for lang in LANGUAGES
    }
    known_at = taught_once_marked()
    for lang, page in pages.items():
        shown = (CONCEPTS - OFF_THE_PAGE) | set(WITH)
        assert set(page) == shown, f"{lang}: {set(page) ^ shown}"
        for concept, entry in page.items():
            assert entry["does"].strip(), f"{lang}: {concept} says nothing"
            example = entry["example"]
            ast.parse(example)
            marked = WITH.get(concept, concept)
            assert marked in known_at, f"{concept}: no lesson teaches it"
            unknown = concepts_used(example) - known_at[marked]
            assert not unknown, f"{lang}: {concept}'s example uses {sorted(unknown)}"
    for concept in pages["en"]:
        counts = {lang: len(page[concept]["example"].split("\n")) for lang, page in pages.items()}
        assert len(set(counts.values())) == 1, f"{concept}'s example: {counts}"


@pytest.mark.parametrize("path", [p for p in CHAPTERS if rewritten(p)], ids=lambda p: p.name)
def test_every_level_of_a_rewritten_chapter_closes(path):
    """Every level says an outro and what was learned; the chapter's last level says
    no learned, since the chapter's closing story recaps (D62)."""
    levels = [i.partition(":")[2] for i in chapter(path)["items"] if i.startswith("level:")]
    for level_id in levels:
        for lang in LANGUAGES:
            text = json.loads(
                (CONTENT / "levels" / level_id / f"text.{lang}.json").read_text(encoding="utf-8")
            )
            assert text.get("outro", "").strip(), f"{level_id} has no outro in {lang}"
            if level_id == levels[-1]:
                assert "learned" not in text, f"{level_id}, the chapter's last, says learned"
            else:
                assert text.get("learned", "").strip(), f"{level_id} says no learned in {lang}"
    assert chapter(path)["items"][-1].startswith("story:"), "the chapter closes with a story"


def level_json(item_id: str) -> dict:
    return json.loads((CONTENT / "levels" / item_id / "level.json").read_text(encoding="utf-8"))


def walked(item_id: str, way: int = 0) -> list[tuple[int, int]]:
    """The tiles the wizard stands on in a level's solution, from its start to its end,
    in its first way, or the one given."""
    directory = CONTENT / "levels" / item_id
    level = Level.from_directory(directory)
    level = level.ways[way][1] if level.ways else level
    result = run_code(level, (directory / "solution.py").read_text(encoding="utf-8"))
    tiles = [tuple(level.start)]
    tiles += [
        tuple(e.data["to"]) for e in result.events if e.actor == "wizard" and e.kind == "move"
    ]
    return tiles


def scene_pairs() -> list[tuple[str, str]]:
    """Each level on a scene with the level before it in its chapter on the same scene."""
    pairs = []
    for path in CHAPTERS:
        levels = [i.partition(":")[2] for i in chapter(path)["items"] if i.startswith("level:")]
        for before, after in zip(levels, levels[1:], strict=False):
            scene = level_json(after).get("scene")
            if scene and level_json(before).get("scene") == scene:
                pairs.append((before, after))
    return pairs


@pytest.mark.parametrize(("before", "after"), scene_pairs(), ids=lambda v: v)
def test_a_level_on_a_scene_starts_where_the_one_before_it_ended(before, after):
    """D65: where a level ends the next begins, on the same tile: its end, or, with no
    end, the tile its solution leaves the wizard on; but a fix or an improve level that
    plays the level before it again, from the start, begins where that one began. A level
    whose ways end on different cells, the brooms in a row, is followed from where its
    solution leaves the wizard in one of them (the row's end, in its longest way)."""
    ended = level_json(before).get("end") or list(walked(before)[-1])
    again = level_json(after).get("kind") in ("fix", "improve") and level_json(before)["start"]
    ways = [
        list(walked(before, way)[-1]) for way in range(len(level_json(before).get("ways", [])))
    ]
    # The dark tunnel starts where the child cannot know (D152); three of the shed's
    # levels start where the plan puts them.
    if after in STARTS_SAID:
        assert level_json(after)["start"] == STARTS_SAID[after]
    elif after != "the-dark-tunnel":
        assert level_json(after)["start"] in (ended, again, *ways)


#: The shed's levels that start where the plan puts them rather than where the one before
#: ended: the wall's at the shed's door; the nearest broom's in the middle of the floor;
#: the straw's on the floor's first row, where a find_all gives the floor's brooms; and
#: the check, which plays the wall's program again, where the wall's began.
STARTS_SAID = {
    "the-brooms-on-the-wall": [9, 8],
    "the-nearest-broom": [9, 7],
    "the-brooms-in-the-straw": [10, 6],
    "the-check": [9, 8],
}


SCENE_LEVELS = sorted(
    p.name for p in (CONTENT / "levels").iterdir() if "scene" in level_json(p.name)
)


@pytest.mark.parametrize("item_id", SCENE_LEVELS)
def test_a_friend_stands_off_the_solution_s_way(item_id):
    """D66: the friend who teaches stands near, never where the solution walks."""
    path = set(walked(item_id))
    for actor in level_json(item_id).get("actors", []):
        if actor["kind"] == "friend":
            assert tuple(actor["at"]) not in path, f"{actor['id']} stands on the way"


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_says_who_teaches_it(path):
    """D67: a lesson is drawn as its teacher speaking, a character of the story's;
    `friend` is the friend of the wizard's other gender, Nuri or Teku (D77), and
    `mate` the friend of the wizard's own (D84)."""
    speaker = json.loads((path / "lesson.json").read_text(encoding="utf-8")).get("speaker")
    characters = json.loads((ROOT / "i18n" / "en.json").read_text(encoding="utf-8"))["characters"]
    assert speaker in ("friend", "mate") or speaker in characters, (
        f"{path.name} names no teacher of the story's"
    )


#: What chapter 3 no longer says to a child (D141, D145), in the Spanish and the English.
OUT_OF_THE_WORDS = {
    "es": re.compile(r"pregunt|encantad|bajito|varias (formas|maneras)", re.I),
    "en": re.compile(r"\benchanted\b|\bwhisper|several ways|\basks?\b|\bquestion\b", re.I),
}


def chapter_3_texts(lang: str) -> list[tuple[str, str]]:
    """Every text of chapter 3's stops that the child reads, by its item."""
    items = json.loads((CONTENT / "chapters" / "03-passages" / "chapter.json").read_text())[
        "items"
    ]
    found = []
    for item in items:
        kind, _, item_id = item.partition(":")
        if kind == "lesson":
            text = (CONTENT / "lessons" / item_id / f"{lang}.md").read_text(encoding="utf-8")
        else:
            folder = "stories" if kind == "story" else "levels"
            text = (CONTENT / folder / item_id / f"text.{lang}.json").read_text(encoding="utf-8")
        found.append((item, text))
    return found


@pytest.mark.parametrize("lang", LANGUAGES)
def test_chapter_3_says_nothing_the_owner_took_out_of_it(lang):
    """A program looks and sees, it never asks; the tunnel is dark; the game's doing is
    shown, not told (D141, D145). The cold voice alone whispers."""
    for item, text in chapter_3_texts(lang):
        said = text.replace("susurra", "").replace("whispers", "")
        found = OUT_OF_THE_WORDS[lang].search(said)
        assert not found, f"{item}, {lang}: {found.group(0)}"


def every_text(lang: str) -> list[tuple[str, str]]:
    """Every text of the course's stops the child reads, by its item."""
    found = []
    for path in sorted((CONTENT / "chapters").glob("*/chapter.json")):
        for item in json.loads(path.read_text(encoding="utf-8"))["items"]:
            kind, _, item_id = item.partition(":")
            folder = {"story": "stories", "level": "levels"}.get(kind)
            name = f"text.{lang}.json" if folder else f"{lang}.md"
            found.append(
                (item, (CONTENT / (folder or "lessons") / item_id / name).read_text("utf-8"))
            )
    return found


#: Where a metaphor for an idea has no place: past the lesson that first explains it.
METAPHORS = {
    "es": re.compile(r"pregunt|bajo (un|su propio|el) nombre", re.I),
    "en": re.compile(r"\basks?\b|\basking\b|under (a|its own|the) name", re.I),
}
#: What says it in the ordinary sense, of no programming idea, or recalls it once in
#: parentheses, as the owner allows the second time.
MAY_SAY = {"story:the-letter", "story:the-tower", "level:the-lost-book"}
#: A request, not a question: the first instruction asks the wizard for a method (D350),
#: as the Spanish *le pide* does, and a child may ask for a hint.
REQUESTS = re.compile(r"asks your wizard for|ask for a hint", re.I)


@pytest.mark.parametrize("lang", LANGUAGES)
def test_a_metaphor_stands_only_where_its_idea_is_first_explained(lang):
    """The owner, 2026-11-07: the easy word the first time, *in programming it is called
    X*, and then X; the second time it may be recalled in parentheses. *Preguntar* is out."""
    for item, text in every_text(lang):
        if item in MAY_SAY:
            continue
        found = METAPHORS[lang].search(REQUESTS.sub("", text))
        assert not found, f"{item}, {lang}: {found.group(0)}"


#: The thing in the floor is a hole that opens, never a slab, and nothing goes and comes
#: (D167), in every text of the course and in the game's own words.
NO_SLAB = {
    "es": re.compile(r"\blosas?\b|va y viene|van y vienen", re.I),
    "en": re.compile(r"\bslabs?\b|comes? and go(es)?\b", re.I),
}


@pytest.mark.parametrize("lang", LANGUAGES)
def test_the_hole_is_never_a_slab(lang):
    """The owner, 2026-11-08: the picture shows a round hole that opens in the floor, so
    every text speaks of a hole, a magic trap or a dark portal the first time (D167)."""
    words = (ROOT / "i18n" / f"{lang}.json").read_text(encoding="utf-8")
    for item, text in [*every_text(lang), (f"i18n/{lang}.json", words)]:
        found = NO_SLAB[lang].search(text)
        assert not found, f"{item}, {lang}: {found.group(0)}"
    lesson = (CONTENT / "lessons" / "kirra-and-osto" / f"{lang}.md").read_text(encoding="utf-8")
    first = {"es": "una trampa mágica, o un portal oscuro", "en": "a magic trap, or a dark portal"}
    assert first[lang] in lesson


# The child is told what may differ at each run, never of ways (D204).


#: Every text the child reads: the levels', the stories', the guide's, the lessons'
#: pages, and the page's own words in i18n/.
def child_texts() -> list[tuple[str, str]]:
    found = []

    def strings(value, where):
        if isinstance(value, str):
            found.append((where, value))
        elif isinstance(value, dict):
            for key, inner in value.items():
                strings(inner, f"{where}.{key}")
        elif isinstance(value, list):
            for index, inner in enumerate(value):
                strings(inner, f"{where}[{index}]")

    for path in sorted(CONTENT.glob("*/*/text.*.json")) + sorted(
        CONTENT.glob("guide/text.*.json")
    ):
        strings(json.loads(path.read_text(encoding="utf-8")), path.relative_to(CONTENT).as_posix())
    for path in sorted(CONTENT.glob("lessons/*/*.md")):
        found.append((path.relative_to(CONTENT).as_posix(), path.read_text(encoding="utf-8")))
    for path in sorted((ROOT / "i18n").glob("*.json")):
        catalog = json.loads(path.read_text(encoding="utf-8"))
        # Only ?debug's select of ways and its won way say the word (D204).
        for key in ("way_label",):
            catalog["level"].pop(key)
        catalog["outcome"].pop("way_won")
        strings(catalog, f"i18n/{path.name}")
    return found


#: The word in any of its innocent uses, each as the texts have it: a direction, a road,
#: a manner of doing something, never a level's arrangements.
INNOCENT_WAYS = [
    "watch which way they look",
    "come back this way",
    "This way you can see",
    "Python's own way",
    "two ways to wait",
    "This is the way home",
    "back the same way",
    "the shortest way",
    "check which way Dask",
    "in any of the four ways",
    "The way in",
    "somewhere on the way",
    "Both ways will",
    "a long way",
    "in a good way",
    "look this way",
    "which way Dask looks",
    "look the same way",
    "on the way home",
    "another way to cross",
    "When is each way handy",
    "goes the right way",
    "choose the way by it",
    "the same way to the cell",
    "The way goes on",
    "along the way",
    "on your way",
    "the way down",
    "chose your way",
    "this way the flying",
    "looks this way",
    "find our way",
    "know the way",
    "is in my way",
    "is in the way",
    "That way cannot",
    "The way the",
    "de la misma manera",
    "Hay una manera de encontrar",
    "a way to find all the things",
    "came down that way",
    "the way is three stretches",
    "The way to the wand bank",
    "the game's way of writing",
]
WAY_WORD = re.compile(r"\b(ways?|maneras?)\b", re.IGNORECASE)


def test_no_text_the_child_reads_tells_of_a_level_s_ways():
    """D204: `manera` and `way` only in their innocent uses, which the list names."""
    for where, text in child_texts():
        for found in WAY_WORD.finditer(text):
            near = text[max(0, found.start() - 30) : found.end() + 30]
            assert any(innocent in near for innocent in INNOCENT_WAYS), f"{where}: …{near}…"


#: The turns of phrase D224 rules out in Spanish: a broom untied, where its knot is; and
#: a sentence that ends, does, finishes or makes *la paja*.
UNTIED_BROOMS = [
    r"\bdes[aá]t\w*\s+(una|la|las|esa|cada|todas\s+las)\s+escobas?\b",
    r"\bescobas?\b[^.!?]{0,30}\bdesatad[ao]s?\b",
    r"\bdes[aá]t\w*las?\b",
    r"\bdesatar\s+cada\s+una\b",
]
STRAW_DONE = [
    r"\b(termin\w*|acab\w*|hac(er|emos|éis|es|e|en)|hago|hice|hizo|hech[oa]s?)\s+(con\s+)?la\s+paja\b",
]


def test_no_spanish_text_unties_a_broom_or_ends_the_straw():
    """D224: what is untied is the knot, never the broom; *la paja* names only where the
    brooms lie. Comments of a starting code are read too."""
    for where, text in child_texts():
        if "/text.en.json" in where or where.endswith("en.md") or "i18n/en.json" in where:
            continue
        for pattern in UNTIED_BROOMS + STRAW_DONE:
            for line in text.split("\n"):
                found = re.search(pattern, line, re.IGNORECASE)
                assert not found, f"{where}: …{line.strip()[:120]}…"


def test_no_english_text_says_brackets_alone():
    """D398: `()` are parentheses, `[]` square brackets and `{}` curly braces, in every
    text the child reads, a lesson's short form and replies with them."""
    texts = [
        (where, text)
        for where, text in child_texts()
        if "/text.en.json" in where or where.endswith("en.md") or "i18n/en.json" in where
    ]
    for path in sorted(CONTENT.glob("lessons/*/replies.en.json")):
        texts.append((path.relative_to(CONTENT).as_posix(), path.read_text(encoding="utf-8")))
    for where, text in texts:
        found = re.search(r"(?<!square )\bbrackets?\b", text, re.IGNORECASE)
        assert not found, f"{where}: …{text[max(0, found.start() - 40) : found.end()]}"


@pytest.mark.parametrize(
    "path", sorted(CONTENT.glob("levels/*/level.json")), ids=lambda p: p.parent.name
)
def test_a_level_with_ways_says_what_may_differ_and_never_names_them(path):
    """D204: `changes` in every language where the level has ways; `ways` nowhere."""
    ways = json.loads(path.read_text(encoding="utf-8")).get("ways")
    for lang in LANGUAGES:
        text = json.loads((path.parent / f"text.{lang}.json").read_text(encoding="utf-8"))
        assert "ways" not in text
        if ways:
            assert isinstance(text.get("changes"), str) and text["changes"].strip()
        else:
            assert "changes" not in text


#: The shed's order (D217, sprint 43's 2.4): the if inside the for and the check right
#: after the wall, then the comparisons, one broom, and all of them.
SHED_ORDER = [
    "level:the-brooms-on-the-wall",
    "lesson:checking-each",
    "level:the-check",
    "lesson:less-or-greater",
    "level:the-nearest-broom",
    "level:the-brooms-in-the-straw",
    "story:the-flying-lesson",
]


def test_the_shed_goes_from_the_easy_to_the_hard():
    items = course()
    start = items.index(SHED_ORDER[0])
    assert items[start : start + len(SHED_ORDER)] == SHED_ORDER


#: A comment line that a sentence goes on from: it does not end as a sentence or a
#: clause does, and the next line is a comment too.
GOES_ON = re.compile(r"[^.:!?]$")


@pytest.mark.parametrize(
    "path", sorted(CONTENT.glob("levels/*/text.*.json")), ids=lambda p: f"{p.parent.name}-{p.stem}"
)
def test_a_comment_of_a_starting_code_is_one_line_a_sentence(path):
    """D223: no sentence of a comment is cut into several `#` lines to fit a width; the
    editor wraps a line that does not fit. The fallen book's comment on `reveal` is the
    one sentence given on two lines, as its text was handed over (sprint 61)."""
    if path.parent.name == "the-fallen-book":
        return
    lines = json.loads(path.read_text(encoding="utf-8")).get("starting_code", "").split("\n")
    for line, after in zip(lines, lines[1:], strict=False):
        said, next_said = line.strip().removeprefix("#").strip(), after.strip()
        if line.strip().startswith("#") and said and next_said.startswith("#"):
            assert not GOES_ON.search(said), f"{path.parent.name}: {line!r} goes on in {after!r}"


@pytest.mark.parametrize("level", ["the-nearest-broom", "the-brooms-in-the-straw"])
@pytest.mark.parametrize("lang", LANGUAGES)
def test_a_long_program_is_given_as_comments_one_for_each_instruction(level, lang):
    """D218: every line of the starting code is empty, spaces or a comment; an indented
    comment, or the comments that go on from it, is followed by a line of spaces at
    least as deep, where the line it asks for is written; no line of code."""
    text = json.loads(
        (CONTENT / "levels" / level / f"text.{lang}.json").read_text(encoding="utf-8")
    )
    lines = text["starting_code"].split("\n")
    assert lines[-1] == ""
    lines = lines[:-1]
    for number, line in enumerate(lines):
        assert line.strip() == "" or line.lstrip().startswith("#"), f"{level} {lang}: {line!r}"
        depth = len(line) - len(line.lstrip())
        if line.strip().startswith("#") and depth > 0:
            # Under the comment, or under the comments that go on from it, the room.
            below = next(
                (later for later in lines[number + 1 :] if not later.strip().startswith("#")), None
            )
            assert below is not None and below.strip() == "" and len(below) >= depth, (
                f"{level} {lang}: no room under {line!r}"
            )
    comments = [line for line in lines if line.strip().startswith("#")]
    names = (
        "find_nearest",
        "find_all",
        "move_left",
        "move_right",
        "move_up",
        "move_down",
        "untie",
    )
    for name in names:
        if name == "find_all" and level == "the-nearest-broom":
            continue
        if name == "find_nearest" and level == "the-brooms-in-the-straw":
            continue
        assert any(name in line for line in comments), f"{level} {lang}: no comment names {name}"


def test_the_opening_tells_its_first_two_steps_over_its_still():
    """D251: the castle and the letter over the welcome's painting, the journey on."""
    path = CONTENT / "stories" / "the-letter" / "story.json"
    story = json.loads(path.read_text(encoding="utf-8"))
    assert story["opening"] is True
    stills = [step.get("still", False) for step in story["steps"]]
    assert stills == [True, True, False, False, False]


#: What a thing's attributes are taught by: chapter 3's lesson `where-i-am` (D342).
ATTRIBUTES = ("wizard.items", "door.locked")


def test_no_level_or_lesson_of_chapter_2_teaches_a_thing_s_attributes():
    """D342: `wizard.items` and `door.locked` are chapter 3's, taught with `position`."""
    path = CONTENT / "chapters" / "02-the-library"
    for item in chapter(path)["items"]:
        kind, _, item_id = item.partition(":")
        if kind == "level":
            api = level_json(item_id)["api"]
            assert not set(ATTRIBUTES) & set(api), f"{item_id} teaches {api}"
        elif kind == "lesson":
            teaches = json.loads(
                (CONTENT / "lessons" / item_id / "lesson.json").read_text(encoding="utf-8")
            )["teaches"]
            assert not set(ATTRIBUTES) & set(teaches), f"{item_id} teaches {teaches}"


def assigned_kinds(code: str) -> set[str]:
    """The names a program assigns that are a kind of thing (D345): `book = ...`, a
    loop's `for key in ...`."""
    from kydux_world.level import THING_KINDS

    try:
        tree = ast.parse(code)
    except SyntaxError:
        return set()
    return {
        node.id
        for node in ast.walk(tree)
        if isinstance(node, ast.Name)
        and isinstance(node.ctx, ast.Store)
        and node.id in THING_KINDS
    }


def programs_given() -> list[tuple[str, str]]:
    """Every program the course gives or shows: each level's starting code in every
    language and its solutions, and every lesson's blocks."""
    found = []
    for path in sorted((CONTENT / "levels").glob("*/level.json")):
        level = path.parent
        for program in [level / "solution.py", *sorted((level / "solutions").glob("*.py"))]:
            found.append((f"{level.name}/{program.name}", program.read_text(encoding="utf-8")))
        for lang in LANGUAGES:
            text = json.loads((level / f"text.{lang}.json").read_text(encoding="utf-8"))
            found.append((f"{level.name}/text.{lang}", text["starting_code"]))
    for path in LESSONS:
        for lang in LANGUAGES:
            text = for_wizard((path / f"{lang}.md").read_text(encoding="utf-8"), "girl")
            for code in BLOCK.findall(text):
                found.append((f"{path.name}/{lang}.md", code))
    return found


@pytest.mark.parametrize(("where", "code"), programs_given(), ids=lambda v: v[:60])
def test_no_program_keeps_a_find_under_its_search_word(where, code):
    """D345: no starting code, solution or lesson's block assigns to a name that is a
    kind of thing, `book`, `key`, `broom`, `door`, in either language."""
    assert not assigned_kinds(code), f"{where} assigns {assigned_kinds(code)}"


@pytest.mark.parametrize("path", sorted((CONTENT / "levels").glob("*/level.json")))
def test_no_program_names_a_thing_by_its_id_unless_it_is_a_variable(path):
    """D344: a solution, another solution or a wrong program names a found thing by the
    variable it kept it in, never by the thing's id; a search word written as a name, the
    mistake a wrong program may show, is not an id."""
    from kydux_world.level import THING_KINDS

    level = Level.from_directory(path.parent)
    ids = {thing.id for thing in level.things} - level.variables - set(THING_KINDS)
    for program in sorted(path.parent.glob("**/*.py")):
        if program.name == "goals.py":
            continue
        try:
            tree = ast.parse(program.read_text(encoding="utf-8"))
        except SyntaxError:
            # A wrong program whose mistake is its form (D218).
            continue
        assigned = {
            n.id
            for n in ast.walk(tree)
            if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)
        }
        named = {
            n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)
        }
        assert not (named & ids) - assigned, f"{program.relative_to(CONTENT)} names {named & ids}"


#: The kinds of `to_find` each level of 2.3's table says (D344); `the-night-walk` says
#: none, its key picked up on the way.
TO_FIND = {
    "the-fallen-book": ["book"],
    "the-lost-book": ["book"],
    "the-book-returned": ["book"],
    "eldras-room": ["book"],
    "the-hidden-key": ["key"],
    "the-moving-key": ["key"],
    "eldras-door": ["key"],
    "the-three-doors": ["door"],
    "the-dark-room": ["key"],
    "the-forgotten-room": ["thread"],
}


def test_the_levels_say_what_is_to_find():
    """D344: chapter 2 from the fallen book on, the three doors and the dark room, the
    levels with brooms to find, and the forgotten room; the night walk says none."""
    brooms = [
        p.parent.name
        for p in sorted((CONTENT / "levels").glob("*/solution.py"))
        if re.search(r'find_(nearest|all)\("broom"\)', p.read_text(encoding="utf-8"))
    ]
    assert len(brooms) == 6
    wanted = {**TO_FIND, **{level: ["broom"] for level in brooms}}
    for path in sorted((CONTENT / "levels").glob("*/level.json")):
        said = json.loads(path.read_text(encoding="utf-8")).get("to_find")
        assert said == wanted.get(path.parent.name), f"{path.parent.name}: {said}"


@pytest.mark.parametrize("lang", LANGUAGES)
def test_every_kind_a_level_asks_to_find_has_its_words_in_the_notebook(lang):
    """D347: the notebook's part of what is to find names each kind, `notebook.find.<kind>`."""
    words = json.loads((ROOT / "i18n" / f"{lang}.json").read_text(encoding="utf-8"))
    for path in sorted((CONTENT / "levels").glob("*/level.json")):
        for kind in json.loads(path.read_text(encoding="utf-8")).get("to_find", []):
            assert words["notebook"]["find"].get(kind), f"{path.parent.name}: {lang} lacks {kind}"


#: A reply's signal in a lesson.json (D381): a family, its value, and a `*` where it
#: holds after the lesson's levels too.
SIGNAL = re.compile(
    r"^(new|error|told|blocked|noted|status|advice|goal|bump|late):[a-z0-9_.]+\*?$"
)


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_s_replies_are_well_made(path):
    """D380, D381: each reply an id of its own in the lesson, the signals it answers, and
    a page of the whole lesson for its link."""
    replies = json.loads((path / "lesson.json").read_text(encoding="utf-8")).get("replies")
    if replies is None:
        return
    count = len(pages((path / f"{LANGUAGES[0]}.md").read_text(encoding="utf-8")))
    ids = [reply["id"] for reply in replies]
    assert replies and len(ids) == len(set(ids)), f"{path.name}: a reply's id twice"
    for reply in replies:
        assert set(reply) == {"id", "when", "page"}, f"{path.name}: {reply}"
        assert re.match(r"^[a-z][a-z0-9_]*$", reply["id"]), f"{path.name}: {reply['id']}"
        assert reply["when"], f"{path.name}/{reply['id']} answers no signal"
        for signal in reply["when"]:
            assert SIGNAL.match(signal), f"{path.name}/{reply['id']}: {signal}"
        assert isinstance(reply["page"], int) and 1 <= reply["page"] <= count, (
            f"{path.name}/{reply['id']}: page {reply['page']} of {count}"
        )


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_every_lesson_has_its_short_form_and_its_replies(path):
    """D392: every lesson holds its short form and its replies' words in every language,
    and in its lesson.json the replies it gives."""
    replies = json.loads((path / "lesson.json").read_text(encoding="utf-8")).get("replies")
    assert replies, f"{path.name} gives no replies"
    for lang in LANGUAGES:
        assert (path / f"short.{lang}.md").is_file(), f"{path.name} has no short.{lang}.md"
        assert (path / f"replies.{lang}.json").is_file(), f"{path.name} has no replies.{lang}.json"


def test_no_level_of_content_holds_replies():
    """The page writes a level's replies (D380); no level.json holds them."""
    for path in sorted((CONTENT / "levels").glob("*/level.json")):
        assert "replies" not in json.loads(path.read_text(encoding="utf-8")), path.parent.name


def words(text: str) -> int:
    """A text's words, a choice for the wizard counted by its first side (D37)."""
    return len(re.sub(r"\{([^|{}]*)\|[^{}]*\}", r"\1", text).split())


#: The owner's own words, kept as dictated past a limit (D409): a lesson's short form
#: by the lesson, a reply by `<lesson>/<reply>`, and the words each holds at most.
OWNERS_WORDS = {
    "a-kind-of-thing": 113,
    "the-two-coordinates/computed": 53,
    "less-or-greater/from_positions": 47,
}


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_s_replies_say_their_words_in_every_language(path):
    """D380: replies.<lang>.json holds the lesson's replies and no other, in every
    language: a title of 8 words at most, a text of 45 at most in one paragraph, code or
    none, and one line of 15 words at most after the code, only where there is code. A
    text the owner dictated holds the words `OWNERS_WORDS` gives it (D409)."""
    replies = json.loads((path / "lesson.json").read_text(encoding="utf-8")).get("replies", [])
    for lang in LANGUAGES:
        file = path / f"replies.{lang}.json"
        if not replies:
            assert not file.is_file(), f"{path.name} has words for replies it does not hold"
            continue
        said = json.loads(file.read_text(encoding="utf-8"))
        assert set(said) == {"replies"}, f"{path.name}/{file.name}"
        assert list(said["replies"]) == [reply["id"] for reply in replies], f"{file.name}"
        for reply_id, reply in said["replies"].items():
            where = f"{path.name}/{file.name}: {reply_id}"
            assert {"title", "text"} <= set(reply) <= {"title", "text", "code", "after"}, where
            assert all(isinstance(value, str) and value.strip() for value in reply.values()), where
            assert words(reply["title"]) <= 8, f"{where}: its title has more than 8 words"
            limit = OWNERS_WORDS.get(f"{path.name}/{reply_id}", 45)
            assert words(reply["text"]) <= limit, f"{where}: its text has more than {limit} words"
            assert "\n" not in reply["text"].strip(), f"{where}: its text is one paragraph"
            if "after" in reply:
                assert "code" in reply, f"{where}: a line after code it does not have"
                assert words(reply["after"]) <= 15, f"{where}: its line after has more than 15"
                assert "\n" not in reply["after"].strip(), f"{where}: its line after is one line"
            prose = INLINE.sub("", " ".join(v for k, v in reply.items() if k != "code"))
            assert not HTML.search(prose), f"{where} has HTML in it"


def short_forms(path: Path) -> dict[str, str]:
    return {
        lang: (path / f"short.{lang}.md").read_text(encoding="utf-8")
        for lang in LANGUAGES
        if (path / f"short.{lang}.md").is_file()
    }


#: A block of Markdown, with its fence's words.
FENCE = re.compile(r"```([^\n]*)\n(.*?)```", re.S)


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_a_lesson_s_short_form_is_one_page_with_the_lesson_s_title(path):
    """D379: short.<lang>.md in every language or in none: the lesson's own title, one
    page, 80 words at most outside its code, one block at most, fenced alike in every
    language, and no HTML. A short form the owner dictated holds the words `OWNERS_WORDS`
    gives it (D409)."""
    shorts = short_forms(path)
    if not shorts:
        return
    assert set(shorts) == set(LANGUAGES), f"{path.name} has a short form in {sorted(shorts)}"
    fences = set()
    for lang, text in shorts.items():
        where = f"{path.name}/short.{lang}.md"
        title = (path / f"{lang}.md").read_text(encoding="utf-8").splitlines()[0]
        assert text.splitlines()[0] == title, f"{where} is not titled {title!r}"
        assert not re.search(r"^---$", text, re.M), f"{where} has more than one page"
        blocks = FENCE.findall(text)
        assert len(blocks) <= 1, f"{where} has {len(blocks)} blocks"
        fences.add(tuple(fence for fence, _ in blocks))
        prose = FENCED.sub("", text).split("\n", 1)[1]
        limit = OWNERS_WORDS.get(path.name, 80)
        assert words(prose) <= limit, f"{where} has {words(prose)} words outside its code"
        assert not HTML.search(INLINE.sub("", prose)), f"{where} has HTML in it"
    assert len(fences) == 1, f"{path.name}'s short forms are fenced differently: {fences}"


def _code_lines(code: str) -> list[str]:
    """A program's lines, each stripped, its comments (by tokenize, where it tokenizes)
    and its empty lines aside."""
    lines = code.split("\n")
    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(code).readline))
    except (tokenize.TokenError, SyntaxError):
        tokens = []
    for token in reversed(tokens):
        if token.type == tokenize.COMMENT:
            row, column = token.start
            lines[row - 1] = lines[row - 1][:column]
    return [line.strip() for line in lines if line.strip()]


def _holds(block: list[str], solution: list[str]) -> bool:
    """Whether a block holds a solution's lines one after another."""
    return any(block[at : at + len(solution)] == solution for at in range(len(block)))


def levels_of_lessons() -> dict[str, list[str]]:
    """Each lesson's levels: those it is an own lesson of, the last lesson before them and
    the lessons right before that one with no level between (D380)."""
    found: dict[str, list[str]] = {}
    own: list[str] = []
    level_seen = True
    for item in course():
        kind, _, item_id = item.partition(":")
        if kind == "lesson":
            own = [item_id] if level_seen else [*own, item_id]
            level_seen = False
        elif kind == "level":
            level_seen = True
            for lesson in own:
                found.setdefault(lesson, []).append(item_id)
    return found


@pytest.mark.parametrize("path", LESSONS, ids=lambda p: p.name)
def test_no_short_form_and_no_reply_holds_a_level_s_solution(path):
    """None of the blocks of a lesson's short form and replies holds, line after line,
    the whole solution of a level of its lesson; a level solved by one line aside."""
    blocks = [code for text in short_forms(path).values() for _, code in FENCE.findall(text)]
    for lang in LANGUAGES:
        file = path / f"replies.{lang}.json"
        if file.is_file():
            said = json.loads(file.read_text(encoding="utf-8"))["replies"].values()
            blocks += [reply["code"] for reply in said if "code" in reply]
    for level in levels_of_lessons().get(path.name, []):
        solution = _code_lines((CONTENT / "levels" / level / "solution.py").read_text())
        if len(solution) < 2:
            continue
        for block in blocks:
            assert not _holds(_code_lines(for_wizard(block, "girl")), solution), (
                f"{path.name} gives {level}'s solution"
            )


#: The words a start card holds at most, in every language (D397).
CARD_WORDS = 40


@pytest.mark.parametrize("lang", LANGUAGES)
def test_a_start_card_is_forty_words_or_fewer(lang):
    """D397: every level's `intro`, the wizard's words put in for a boy and for a girl, is
    40 words or fewer, a word being what stands between spaces."""
    long = []
    for item in course():
        kind, _, level = item.partition(":")
        if kind != "level":
            continue
        path = CONTENT / "levels" / level / f"text.{lang}.json"
        intro = json.loads(path.read_text(encoding="utf-8")).get("intro", "")
        for gender in ("boy", "girl"):
            count = len(for_wizard(intro, gender, lang=lang).split())
            if count > CARD_WORDS:
                long.append(f"{level} for a {gender}: {count} words")
    assert not long, long
