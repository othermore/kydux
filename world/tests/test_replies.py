"""A lesson's reply to a failed run (D380 to D382, D389, D393 to D395): the signals of a
run, their order, the choice, the checks, what the finds gave; and every wrong program of a level
whose lessons reply brings the reply its level's wrong/replies.json says.

A level is built here as the page gives it to the world (app/src/main.ts): with the
names and the spells the course has taught up to it, and with `replies` made from the
course and the lessons' lesson.json: the starting code in the language shown, the level's
own lessons (the last lesson before it, and the lessons right before that one with no
level between them, a story between two not parting them) and every lesson before it
that holds replies, in the course's order.
"""

import json
from pathlib import Path

import pytest
from kydux_world.level import Level, LevelError, on_scene, read_scene
from kydux_world.replies import Answer, choose, given_unchanged
from kydux_world.run import run_code
from kydux_world.world import World
from wizard_words import for_wizard

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "content"
LEVELS = CONTENT / "levels"
LANGUAGES = sorted(p.stem for p in (ROOT / "i18n").glob("*.json"))


def course() -> list[str]:
    chapters = sorted((CONTENT / "chapters").glob("*/chapter.json"))
    return [item for path in chapters for item in json.loads(path.read_text())["items"]]


def lesson_replies(lesson: str) -> list[dict]:
    return json.loads((CONTENT / "lessons" / lesson / "lesson.json").read_text()).get(
        "replies", []
    )


def own_lessons(level_id: str) -> list[str]:
    """The level's own lessons, in the course's order (2.4)."""
    items = course()
    found: list[str] = []
    for item in reversed(items[: items.index(f"level:{level_id}")]):
        kind, _, item_id = item.partition(":")
        if kind == "lesson":
            found.append(item_id)
        elif kind == "level" and found:
            break
    return found[::-1]


def page_replies(level_id: str, lang: str = "en") -> dict | None:
    """The `replies` the page writes in a level, or None where its own lessons hold none:
    its starting code as the page gives it, the wizard's words put in (D37), its own
    lessons, and the lessons before it that hold replies."""
    items = course()
    own = own_lessons(level_id)
    if not any(lesson_replies(lesson) for lesson in own):
        return None
    before = items[: items.index(f"level:{level_id}")]
    lessons = [
        {"lesson": item_id, "replies": lesson_replies(item_id)}
        for kind, _, item_id in (item.partition(":") for item in before)
        if kind == "lesson" and lesson_replies(item_id)
    ]
    text = json.loads((LEVELS / level_id / f"text.{lang}.json").read_text(encoding="utf-8"))
    given = for_wizard(text.get("starting_code", ""), "boy", lang=lang)
    return {"given": given, "own": own, "lessons": lessons}


def known(level_id: str) -> tuple[list[str], list[str]]:
    """The names and the spells the course has taught up to a level, its own among them
    (D40, D80)."""
    names: list[str] = []
    spells: list[str] = []
    for item in course():
        kind, _, item_id = item.partition(":")
        if kind != "level":
            continue
        data = json.loads((LEVELS / item_id / "level.json").read_text())
        names += [name for name in data.get("api", []) if name not in names]
        spells += [spell for spell in data.get("spells", []) if spell not in spells]
        if item_id == level_id:
            return names, spells
    raise AssertionError(f"{level_id} is in no chapter")


def as_given(level_id: str, lang: str = "en", replies: bool = True) -> Level:
    """A level as the page gives it to the world: its level.json on its scene, the names
    and the spells known up to it, and its replies."""
    directory = LEVELS / level_id
    data = json.loads((directory / "level.json").read_text(encoding="utf-8"))
    if "scene" in data:
        data = on_scene(data, read_scene(CONTENT / "scenes", data["scene"], data.get("id")))
    if (directory / "goals.py").is_file():
        data["goals_source"] = (directory / "goals.py").read_text(encoding="utf-8")
    data["api"], data["spells"] = known(level_id)
    made = page_replies(level_id, lang) if replies else None
    if made is not None:
        data["replies"] = made
    return Level.from_dict(data)


def said(result) -> str | dict | None:
    """What a run brought, as wrong/replies.json says it."""
    if result.reply_elsewhere is not None:
        return {"elsewhere": f"{result.reply_elsewhere['lesson']}/{result.reply_elsewhere['id']}"}
    if result.reply is not None:
        return f"{result.reply['lesson']}/{result.reply['id']}"
    return None


# The course's wrong programs.

REPLIED = sorted(p.parent.parent.name for p in LEVELS.glob("*/wrong/replies.json"))
PROGRAMS = [
    (level, name)
    for level in REPLIED
    for name in sorted(json.loads((LEVELS / level / "wrong" / "replies.json").read_text()))
]


def test_every_level_says_its_wrong_programs_replies():
    levels = [item.partition(":")[2] for item in course() if item.startswith("level:")]
    assert REPLIED == sorted(levels)


@pytest.mark.parametrize("level", REPLIED)
def test_every_wrong_program_is_named_and_every_name_is_a_program(level):
    named = set(json.loads((LEVELS / level / "wrong" / "replies.json").read_text()))
    programs = {p.stem for p in (LEVELS / level / "wrong").glob("*.py")}
    assert named == programs


def starting_code(level_id: str, lang: str = "en") -> str:
    """A level's starting code as the page gives it, the wizard's words put in (D37)."""
    text = json.loads((LEVELS / level_id / f"text.{lang}.json").read_text(encoding="utf-8"))
    return for_wizard(text.get("starting_code", ""), "boy", lang=lang)


def wrong_program(level: str, name: str, lang: str) -> str:
    """A wrong program of a level, in a language: the one written in its file, but the
    level's given program, which is run as the language gives it, its names translated."""
    code = (LEVELS / level / "wrong" / f"{name}.py").read_text(encoding="utf-8")
    if given_unchanged(code, starting_code(level)) is not None:
        return starting_code(level, lang)
    return code


@pytest.mark.parametrize("lang", LANGUAGES)
@pytest.mark.parametrize(("level", "name"), PROGRAMS)
def test_a_wrong_program_brings_the_reply_its_level_says(level, name, lang):
    wanted = json.loads((LEVELS / level / "wrong" / "replies.json").read_text())[name]
    result = run_code(as_given(level, lang), wrong_program(level, name, lang))
    if isinstance(wanted, dict):
        assert said(result) == wanted, (result.reply, result.failure)
        return
    assert result.reply_elsewhere is None
    assert said(result) == wanted, (result.failure, result.reply)
    if wanted is None:
        assert result.failure in ("none",) or result.failure.startswith("own:")
    else:
        assert result.failure == wanted


def test_every_reply_of_a_lesson_is_brought_by_a_wrong_program():
    brought = set()
    for level, name in PROGRAMS:
        code = (LEVELS / level / "wrong" / f"{name}.py").read_text(encoding="utf-8")
        result = run_code(as_given(level), code)
        for reply in (result.reply, result.reply_elsewhere):
            if reply is not None:
                brought.add(f"{reply['lesson']}/{reply['id']}")
    lessons = sorted(p.parent.name for p in (CONTENT / "lessons").glob("*/lesson.json"))
    every = {f"{lesson}/{reply['id']}" for lesson in lessons for reply in lesson_replies(lesson)}
    assert every and every <= brought, sorted(every - brought)


def _programs(level: str) -> list[str]:
    folder = LEVELS / level
    files = [folder / "solution.py", *sorted((folder / "solutions").glob("*.py"))]
    files += sorted((folder / "wrong").glob("*.py"))
    return [path.read_text(encoding="utf-8") for path in files if path.is_file()]


@pytest.mark.parametrize("level", REPLIED)
def test_a_run_is_the_same_with_replies_and_without_them_but_for_the_answer(level):
    for code in _programs(level):
        with_them = run_code(as_given(level), code).to_dict()
        without = run_code(as_given(level, replies=False), code).to_dict()
        assert not {"reply", "reply_elsewhere", "failure"} & set(without)
        for result in [with_them, *with_them.get("ways", [])]:
            for key in ("reply", "reply_elsewhere", "failure"):
                result.pop(key, None)
        assert with_them == without


@pytest.mark.parametrize("level", REPLIED)
def test_a_run_won_has_no_answer(level):
    result = run_code(as_given(level), (LEVELS / level / "solution.py").read_text())
    assert result.status == "won"
    assert (result.reply, result.reply_elsewhere, result.failure) == (None, None, None)
    assert not {"reply", "reply_elsewhere", "failure"} & set(result.to_dict())


def test_every_level_of_the_course_is_given_replies():
    levels = [item.partition(":")[2] for item in course() if item.startswith("level:")]
    assert levels and all(page_replies(level) is not None for level in levels)


def test_an_own_lesson_is_the_last_before_the_level_with_no_level_between():
    assert own_lessons("the-stairs") == ["how-much"]
    assert own_lessons("the-reading-room") == ["a-name-for-a-value"]
    assert own_lessons("the-way-in") == ["your-first-spell"]


# The signals and the choice, on a level made here.

ROOM = {
    "id": "room",
    "map": ["#########", "#S.....E#", "#########"],
    "carrying": ["wand"],
    "spells": ["zelim"],
    "goals": [{"kind": "reach", "marker": "E"}],
    "tick_limit": 50,
}


def lessons(*entries: tuple[str, list[tuple[str, list[str]]]]) -> list[dict]:
    return [
        {"lesson": lesson, "replies": [{"id": i, "when": when, "page": 1} for i, when in replies]}
        for lesson, replies in entries
    ]


def level(data: dict = ROOM, given: str = "", own=("b",), entries=None) -> Level:
    entries = entries if entries is not None else lessons(("a", [("x", ["bump:wall*"])]))
    return Level.from_dict(
        {**data, "replies": {"given": given, "own": list(own), "lessons": entries}}
    )


def choice(found: list[str], entries: list[dict], own=("b",), kind: str | None = None) -> Answer:
    made = level(own=own, entries=entries)
    assert made.replies is not None
    return choose(made.replies, found, kind)


def test_a_reply_names_the_lesson_its_id_its_page_and_the_signal_that_brought_it():
    found = choice(["bump:wall"], lessons(("b", [("x", ["bump:wall"])])))
    assert found.reply == {"lesson": "b", "id": "x", "page": 1, "by": "bump:wall"}
    assert found.failure == "b/x"


def test_what_stopped_the_program_comes_before_what_the_wizard_could_not_do():
    entries = lessons(("b", [("far", ["blocked:far"]), ("err", ["error:arguments"])]))
    assert choice(["error:arguments", "blocked:far"], entries).reply["id"] == "err"


def test_what_the_wizard_could_not_do_comes_before_a_goal_unmet():
    entries = lessons(("b", [("goal", ["goal:reach"]), ("far", ["blocked:far"])]))
    assert choice(["blocked:far", "goal:reach"], entries).reply["id"] == "far"


def test_a_goal_of_the_own_lesson_comes_before_a_blocked_of_none():
    entries = lessons(("b", [("goal", ["goal:reach"])]))
    assert choice(["blocked:far", "goal:reach"], entries).reply["id"] == "goal"


def test_the_own_lessons_come_before_the_lessons_kept_from_before():
    entries = lessons(("a", [("kept", ["blocked:far*"])]), ("b", [("own", ["blocked:far"])]))
    assert choice(["blocked:far"], entries).reply["lesson"] == "b"


def test_a_goal_of_the_own_lesson_comes_before_a_goal_kept_from_before():
    entries = lessons(("a", [("kept", ["goal:reach*"])]), ("b", [("own", ["bump:wall"])]))
    assert choice(["goal:reach", "bump:wall"], entries).reply["lesson"] == "b"


def test_the_nearest_lesson_before_comes_first():
    entries = lessons(("a", [("one", ["blocked:far*"])]), ("c", [("two", ["blocked:far*"])]))
    assert choice(["blocked:far"], entries).reply["lesson"] == "c"


def test_a_starred_signal_holds_after_its_lesson_and_one_without_does_not():
    starred = lessons(("a", [("x", ["blocked:far*"])]))
    plain = lessons(("a", [("x", ["blocked:far"])]))
    assert choice(["blocked:far"], starred).reply["lesson"] == "a"
    assert choice(["blocked:far"], plain).reply is None
    assert choice(["blocked:far"], plain).failure == "none"


def test_an_error_with_no_reply_is_the_game_s_own_sentence_and_nothing_more_is_looked_for():
    entries = lessons(("b", [("goal", ["goal:reach"])]))
    found = choice(["error:syntax", "goal:reach"], entries)
    assert found.reply is None
    assert found.failure == "own:error:syntax"


def test_a_told_word_with_no_reply_is_the_game_s_own_sentence():
    entries = lessons(("b", [("goal", ["goal:reach"])]))
    assert choice(["told:too_soon", "goal:reach"], entries).failure == "own:told:too_soon"


def test_a_check_with_no_reply_does_not_stop_the_looking():
    entries = lessons(("b", [("goal", ["goal:reach"])]))
    assert choice(["new:bare_word", "goal:reach"], entries).reply["id"] == "goal"


def test_a_word_told_that_did_not_stop_the_run_is_looked_up_as_told():
    entries = lessons(("b", [("w", ["told:revealed_key"])]))
    found = choice(["word:revealed_key"], entries)
    assert found.reply["id"] == "w"
    assert found.reply["by"] == "word:revealed_key"


def test_the_program_left_as_given_comes_last():
    entries = lessons(
        ("c", [("kept", ["goal:reach*"])]), ("b", [("late", ["late:given_unchanged.notes"])])
    )
    found = choice(["goal:reach", "late:given_unchanged.notes"], entries)
    assert found.reply["lesson"] == "c"
    assert choice(["late:given_unchanged.notes"], entries).reply["id"] == "late"


def test_a_run_nothing_answers_fails_on_none():
    assert choice(["goal:reach"], lessons(("b", [("x", ["bump:wall"])]))).failure == "none"


def test_a_member_another_object_has_brings_its_reply_beside_the_run_s():
    entries = lessons(
        ("a", [("notebook", ["error:unknown_action*"])]),
        ("b", [("whose", ["error:method_elsewhere*"])]),
    )
    found = choice(["error:unknown_action"], entries, kind="unknown_action")
    assert found.reply["id"] == "notebook"
    assert found.elsewhere == {
        "lesson": "b",
        "id": "whose",
        "page": 1,
        "by": "error:method_elsewhere",
    }


def test_a_member_another_object_has_is_no_reply_when_a_check_brought_the_run_s():
    entries = lessons(
        ("b", [("word", ["new:find_unknown_word"]), ("whose", ["error:attribute_elsewhere"])])
    )
    found = choice(["new:find_unknown_word", "error:no_attribute"], entries, kind="no_attribute")
    assert found.reply["id"] == "word"
    assert found.elsewhere is None


def test_the_course_s_member_elsewhere_runs():
    result = run_code(as_given("wennas-door"), "wizard.open()\n")
    assert result.reply_elsewhere["id"] == "whose"
    found = run_code(
        as_given("the-lost-book"), 'my_find = wizard.find_nearest("my_find")\nmy_find.reveal()\n'
    )
    assert found.reply["id"] == "game_word"
    assert found.reply_elsewhere is None


def test_a_level_s_replies_are_well_made():
    for wrong in (
        {"given": "", "own": []},
        {"given": 1, "own": [], "lessons": []},
        {"given": "", "own": [], "lessons": [{"lesson": "a", "replies": []}]},
        {"given": "", "own": [], "lessons": lessons(("a", [("x", ["nothing:here"])]))},
        {"given": "", "own": [], "lessons": lessons(("a", [("X", ["bump:wall"])]))},
        {
            "given": "",
            "own": [],
            "lessons": [
                {"lesson": "a", "replies": [{"id": "x", "when": ["bump:wall"], "page": 0}]}
            ],
        },
    ):
        with pytest.raises(LevelError):
            Level.from_dict({**ROOM, "replies": wrong})


def test_a_level_with_ways_gives_its_replies_to_every_way():
    made = Level.from_dict(
        {
            **ROOM,
            "ways": [{"id": "one"}, {"id": "two", "spells": []}],
            "replies": {
                "given": "",
                "own": ["b"],
                "lessons": lessons(("b", [("x", ["bump:wall"])])),
            },
        }
    )
    assert all(way.replies == made.replies for _, way in made.ways)
    assert made.replies is not None


# The signals a run gives.


def signals_of(code: str, data: dict = ROOM, given: str = "", entries=None) -> list[str]:
    """The run's signals, read by asking for every one."""
    return signals_in(level(data, given, entries=entries), code)


def signals_in(made: Level, code: str) -> list[str]:
    """The signals of a run of a level that carries replies."""
    from kydux_world import replies as module

    seen: list[list[str]] = []
    real = module.choose

    def watched(replies, found, kind=None):
        seen.append(found)
        return real(replies, found, kind)

    module.choose = watched
    try:
        run_code(made, code)
    finally:
        module.choose = real
    return seen[0] if seen else []


def test_the_signals_come_in_their_families_order():
    found = signals_of("wizard.move_left()\nwizard.move_right(2)\n")
    assert found == ["goal:reach", "bump:wall"]


def test_an_error_gives_its_kind():
    assert signals_of("wizard.move_right(1, 2)\n")[0] == "error:arguments"


def test_an_error_with_no_explanation_is_other():
    from kydux_world.replies import signals

    code = "wizard.move_right()\n"
    world = World(level(), code)
    error = {"type": "WorldError", "message": "", "line": None, "explanation": None}
    assert signals(level(), code, world, "error", error, [], []) == ["error:other"]


def test_a_blocked_action_gives_its_reason_and_the_status_too_many_steps():
    found = signals_of("wizard.pick_up()\nwhile True:\n    wizard.wait()\n")
    assert found[:2] == ["blocked:nothing", "status:too_many_ticks"]


# The checks.

SEALED = {
    "id": "sealed",
    "map": ["######", "#S.A.#", "######"],
    "carrying": ["wand"],
    "things": [{"kind": "door", "id": "door", "marker": "A", "sealed": "zelim"}],
    "spells": ["zelim"],
    "goals": [{"kind": "open", "id": "door"}],
    "tick_limit": 50,
}
WORDED = {
    "id": "worded",
    "map": ["######", "#S.A.#", "######"],
    "things": [{"kind": "door", "id": "door", "marker": "A", "password": "ambrel"}],
    "words": ["ambrel"],
    "goals": [{"kind": "open", "id": "door"}],
    "tick_limit": 50,
}
BOTH = {
    **SEALED,
    "things": [
        {"kind": "door", "id": "door", "marker": "A", "sealed": "zelim", "password": "ambrel"}
    ],
    "words": ["ambrel"],
}


def new(code: str, data: dict = ROOM, given: str = "") -> list[str]:
    return [one for one in signals_of(code, data, given) if one.startswith(("new:", "late:"))]


def test_an_empty_program_and_one_of_comments_alone_are_empty():
    assert new("") == ["new:empty_program"]
    assert new("# nothing yet\n\n") == ["new:empty_program"]
    assert new("wizard.move_right()\n") == []


def checked(level_id: str, code: str) -> list[str]:
    """The checks that hold for a run in a level of the course, as signals."""
    found = signals_in(as_given(level_id), code)
    return [one for one in found if one.startswith("new:")]


def answered(level_id: str, code: str) -> str | None:
    """The reply a run in a level of the course brings, `<lesson>/<id>`."""
    return said(run_code(as_given(level_id), code))


def test_the_wizard_s_name_alone_at_the_gate_is_told_apart_and_its_lesson_answers_it():
    assert checked("the-gate", "wizard\n") == ["new:bare_object"]
    assert answered("the-gate", "wizard\n") == "what-a-program-is/alone"


def test_the_wizard_s_name_alone_after_a_step_in_the_corridor_is_the_second_lesson_s():
    assert answered("the-corridor", "wizard.move_down()\nwizard\n") == "objects-and-actions/alone"


@pytest.mark.parametrize("level", ["the-reading-room", "the-hidden-key"])
def test_the_wizard_s_name_alone_in_chapter_2_is_the_second_lesson_s(level):
    code = "wizard\nwizard.move_left()\n"
    result = run_code(as_given(level), code)
    assert result.error is None
    assert said(result) == "objects-and-actions/alone"


@pytest.mark.parametrize(
    "code",
    [
        "for step in range(2):\n    wizard\n",
        "if wizard.position.x > 0:\n    wizard\nwizard.move_left()\n",
    ],
)
def test_a_name_alone_in_a_for_or_an_if_is_told_apart_once_they_are_taught(code):
    assert checked("the-three-doors", code) == ["new:bare_object"]
    assert answered("the-three-doors", code) == "objects-and-actions/alone"


def test_a_name_the_level_gives_of_its_own_written_alone_is_told_apart():
    made = as_given("wennas-door")
    assert "door" in made.ids()
    assert checked("wennas-door", "door\n") == ["new:bare_object"]


@pytest.mark.parametrize(
    "code",
    [
        "wizard.move_down\n",
        "pasos = 3\npasos\n",
        "mago\n",
        "wizard\nwizard.fly()\n",
        "wizard\nwizard.move_down(\n",
    ],
)
def test_a_member_not_called_a_name_made_one_not_given_or_an_error_is_no_name_alone(code):
    assert "new:bare_object" not in checked("the-corridor", code)


def test_an_empty_program_is_no_name_alone():
    assert checked("the-corridor", "") == ["new:empty_program"]


def test_a_name_alone_in_a_run_that_ended_on_an_error_keeps_the_error_s_reply():
    assert answered("the-corridor", "wizard\nwizard.fly()\n") == "objects-and-actions/notebook"


def test_a_name_alone_comes_second_after_the_empty_program_and_before_every_other_check():
    assert new('wizard.say("zelim")\nwizard\n') == ["new:bare_object", "new:spell_said"]
    assert new('wizard\nwizard.say("zelim")\n') == ["new:bare_object", "new:spell_said"]


def test_a_spell_said_is_told_apart_from_a_spell_cast():
    assert new('wizard.say("zelim")\n') == ["new:spell_said"]
    assert new('wizard.say("hello")\n') == []
    assert "new:spell_said" not in new('wizard.cast("zelim")\n')


def test_a_word_with_other_capitals_is_told_apart_from_a_word_spelt_right():
    assert new('wizard.say("Ambrel")\n', WORDED) == ["new:word_capitals"]
    assert new('wizard.say("ambrel")\n', WORDED) == []
    assert new('wizard.cast("Zelim")\n', SEALED) == ["new:word_capitals"]
    assert new('wizard.say("Hello")\n', WORDED) == []


def test_a_word_without_quotes_is_told_apart_from_a_name_the_program_gives():
    assert "new:bare_word" in new("wizard.say(ambrel)\n", WORDED)
    assert new('word = "ambrel"\nwizard.say(word)\n', WORDED) == []
    assert new("for word in [1]:\n    wizard.say(word)\n", WORDED) == []
    assert new("def tell(word):\n    wizard.say(word)\ntell(1)\n", WORDED) == []
    assert new("wizard.say(door)\n", WORDED) == []


@pytest.mark.parametrize("line", ["my steps = 2", "2steps = 2", "steps = = 2"])
def test_a_line_that_gives_a_name_and_cannot_be_read_is_told_apart(line):
    code = f"{line}\nwizard.move_right(steps)\n"
    assert new(code) == ["new:unreadable_assignment"]


@pytest.mark.parametrize(
    "code",
    [
        "wizard move_right()\n",
        "steps = 2\nif steps = 2:\n    wizard.move_right()\n",
        "wizard.move_left(steps = 2\n",
        "steps = 2\nwizard move_right()\n",
    ],
)
def test_a_line_python_cannot_read_that_gives_no_name_is_not(code):
    assert "new:unreadable_assignment" not in new(code)


LIBRARY = {
    "id": "library",
    "map": ["#######", "#S..B.#", "#######"],
    "things": [{"kind": "book", "id": "book", "marker": "B"}],
    "to_find": ["book"],
    "goals": [{"kind": "collect", "id": "book"}],
    "tick_limit": 50,
}


@pytest.mark.parametrize("word", ["my_find", "libro", "treasure"])
def test_a_find_asked_a_word_that_is_no_kind_is_told_apart(word):
    code = f'my_find = wizard.find_nearest("{word}")\nmy_find.reveal()\n'
    assert new(code, LIBRARY) == ["new:find_unknown_word", "new:empty_variable"]


@pytest.mark.parametrize(
    "code",
    [
        'k = wizard.find_nearest("key")\nwizard.move_right(3)\n',
        "k = wizard.find_nearest(book)\n",
        'k = wizard.find_nearest("book")\nwizard.move_right(3)\n',
    ],
)
def test_a_find_of_a_kind_of_the_game_or_of_no_string_is_not(code):
    assert "new:find_unknown_word" not in new(code, LIBRARY)


def test_a_spell_cast_where_it_does_nothing_is_told_apart_with_its_spell():
    assert new('wizard.cast("zelim")\n', SEALED) == ["new:cast_nothing.zelim"]
    acts = 'wizard.move_right()\nwizard.cast("zelim")\n'
    assert run_code(Level.from_dict(SEALED), acts).status == "won"
    assert new(acts + "wizard.move_left()\nwizard.move_left()\n", SEALED) == []


def test_a_cast_that_does_nothing_says_so_in_its_event_and_one_that_acts_does_not():
    nothing = run_code(Level.from_dict(SEALED), 'wizard.cast("zelim")\n')
    acts = run_code(Level.from_dict(SEALED), 'wizard.move_right()\nwizard.cast("zelim")\n')
    assert [e.data for e in nothing.events if e.kind == "cast"][0]["nothing"] is True
    assert "nothing" not in [e.data for e in acts.events if e.kind == "cast"][0]


def test_a_door_that_waits_for_its_word_is_told_apart():
    assert new("wizard.move_right(3)\n", WORDED) == ["new:door_wants_word"]
    bumped = run_code(Level.from_dict(WORDED), "wizard.move_right(3)\n")
    assert [e.data.get("wants") for e in bumped.events if e.kind == "bump"] == ["word"]


def test_a_sealed_door_bumped_is_not_a_door_that_waits_for_its_word():
    assert new("wizard.move_right(3)\n", BOTH) == []
    bumped = run_code(Level.from_dict(BOTH), "wizard.move_right(3)\n")
    assert all("wants" not in e.data for e in bumped.events if e.kind == "bump")


def test_a_door_bumped_after_its_word_was_said_to_its_seal_is_the_seal_s():
    code = 'wizard.move_right()\nwizard.say("ambrel")\nwizard.cast("zelim")\nwizard.move_right()\n'
    result = run_code(Level.from_dict(BOTH), code)
    assert any(e.kind == "unheard" for e in result.events)
    assert [e.data.get("wants") for e in result.events if e.kind == "bump"] == ["word"]
    found = new(code, BOTH)
    assert "new:door_wants_word" not in found


GIVEN = "# Walk to the mark.\nwizard.move_right()\nwizard.move_right(2)  # the rest\n"


def test_the_program_left_as_given_is_told_apart_from_one_changed():
    assert given_unchanged(GIVEN, GIVEN) == "notes"
    assert given_unchanged("wizard.move_right()\n\nwizard.move_right(2)   \n", GIVEN) == "notes"
    assert given_unchanged("# Mine\nwizard.move_right()\nwizard.move_right(2)\n", GIVEN) == "notes"
    assert given_unchanged("wizard.move_right()\nwizard.move_right(3)\n", GIVEN) is None


def test_a_given_program_with_no_comment_is_plain():
    plain = "wizard.move_right()\n"
    assert given_unchanged(plain, plain) == "plain"


def test_the_program_left_as_given_never_holds_for_an_empty_one_nor_one_that_does_not_tokenize():
    assert given_unchanged("", "") is None
    assert given_unchanged("# only a note\n", "# only a note\n") is None
    assert given_unchanged('wizard.say("a\n', 'wizard.say("a\n') is None
    assert given_unchanged("wizard.move_right(\n", "wizard.move_right(\n") is None


def test_the_program_left_as_given_is_the_last_signal():
    code = "wizard.move_right()\n"
    found = signals_of(code, ROOM, code)
    assert found[-1] == "late:given_unchanged.plain"
    assert signals_of(code, ROOM, "# Go\n" + code)[-1] == "late:given_unchanged.notes"


# What the finds gave.

KEYS = {
    "id": "keys",
    "map": ["########", "#S..K.L#", "########"],
    "things": [
        {"kind": "key", "id": "key", "marker": "K"},
        {"kind": "book", "id": "book", "marker": "L"},
    ],
    "goals": [{"kind": "collect", "id": "key"}],
    "tick_limit": 50,
}


def goal_signal(code: str, data: dict = KEYS) -> list[str]:
    return [one for one in signals_of(code, data) if one.startswith("goal:")]


def test_a_thing_found_and_left_is_told_apart_from_one_never_looked_for():
    assert goal_signal('k = wizard.find_nearest("key")\n') == ["goal:collect.found"]
    assert goal_signal("wizard.move_right(3)\n") == ["goal:collect"]
    assert goal_signal('b = wizard.find_nearest("book")\n') == ["goal:collect"]


def test_a_thing_of_the_kind_a_goal_asks_found_and_left_is_told_apart():
    kind = {**KEYS, "goals": [{"kind": "collect", "of": "key"}]}
    assert goal_signal('ks = wizard.find_all("key")\n', kind) == ["goal:collect.found"]
    assert goal_signal('b = wizard.find_nearest("book")\n', kind) == ["goal:collect"]


def test_the_world_keeps_what_each_find_was_asked_and_gave():
    world = World(Level.from_dict(KEYS), "")
    world.wizard.find_nearest("key")
    world.wizard.find_all("door")
    world.wizard.find_item("book")
    assert [(find.method, find.asked, [t.name for t in find.gave]) for find in world.finds] == [
        ("find_nearest", "key", ["key"]),
        ("find_all", "door", []),
        ("find_item", "book", []),
    ]


def test_the_finds_are_in_no_event_and_in_no_result():
    result = run_code(level(KEYS), 'k = wizard.find_nearest("key")\n').to_dict()
    assert "finds" not in json.dumps(result)
    assert not any(event["kind"] == "find" for event in result["events"])


def test_a_level_without_replies_gives_none_of_the_three():
    result = run_code(Level.from_dict(ROOM), "")
    assert result.status == "incomplete"
    assert (result.reply, result.reply_elsewhere, result.failure) == (None, None, None)
    assert not {"reply", "reply_elsewhere", "failure"} & set(result.to_dict())


def test_a_failed_run_of_a_level_with_replies_always_says_what_it_failed_on():
    result = run_code(level(), "wizard.move_left()\n")
    assert result.failure == "a/x"
    assert run_code(level(), "wizard.move_right(1, 2)\n").failure == "own:error:arguments"
    assert run_code(level(entries=[]), "wizard.wait()\n").failure == "none"


# The checks of a level to fix run as given, of chapters 3 to 5's mistakes and of a name
# that does not exist (D393 to D395).


def test_a_level_to_fix_run_as_given_is_told_apart_first_of_every_check():
    plain = checked("the-wrong-door", starting_code("the-wrong-door"))
    assert plain[0] == "new:fix_unchanged.plain"
    assert answered("the-wrong-door", starting_code("the-wrong-door")) == "notes/as_given"
    notes = checked("the-check", starting_code("the-check"))
    assert notes[0] == "new:fix_unchanged.notes"
    # The given program ends on a broom with no knot, the mistake the level gives.
    assert answered("the-check", starting_code("the-check")) == "notes/level_notes"


def test_a_level_to_improve_run_as_given_is_no_level_to_fix_and_its_last_signal_is_late():
    found = signals_in(as_given("the-three-doors"), starting_code("the-three-doors"))
    assert not [one for one in found if one.startswith("new:fix_unchanged")]
    assert found[-1] == "late:given_unchanged.plain"


def test_a_level_to_fix_run_with_one_number_changed_is_not_as_given():
    given = starting_code("the-wrong-door")
    changed = given.replace("move_left(3)", "move_left(4)")
    assert changed != given
    found = checked("the-wrong-door", changed)
    assert not [one for one in found if one.startswith("new:fix_unchanged")]


STATUES = (
    "if dask.facing == {}:\n    wizard.move_down(2)\nwizard.move_right(4)\nwizard.move_down(2)\n"
)


def test_a_direction_without_quotes_in_a_comparison_is_told_apart():
    assert "new:bare_direction" in checked("by-the-statues", STATUES.format("up"))


@pytest.mark.parametrize(
    "code",
    [
        'up = "up"\n' + STATUES.format("up"),
        STATUES.format('"up"'),
        "wizard.move_up()\n",
    ],
)
def test_a_direction_given_a_value_or_in_quotes_or_a_method_is_not(code):
    assert "new:bare_direction" not in checked("by-the-statues", code)


def test_a_function_defined_and_never_called_is_told_apart():
    assert new("def walk():\n    wizard.move_right(6)\n") == ["new:def_never_called"]


@pytest.mark.parametrize(
    "code",
    [
        "def walk():\n    wizard.move_right(6)\nwalk()\n",
        "class Walker:\n    def walk(self):\n        wizard.move_right(6)\n",
        "def walk():\n    wizard.move_right(6)\nwizard.move_right(1, 2)\n",
    ],
)
def test_a_function_called_a_method_of_a_class_or_a_run_ended_on_an_error_is_not(code):
    assert "new:def_never_called" not in new(code)


@pytest.mark.parametrize(
    "code",
    [
        'if dask.facing = "up":\n    wizard.move_down(2)\n',
        "while x = 1:\n    wizard.move_down(2)\n",
    ],
)
def test_one_equals_in_a_condition_is_told_apart(code):
    assert checked("by-the-statues", code) == ["new:single_equals"]


@pytest.mark.parametrize(
    "code",
    [
        'if dask.facing == "up"\n    wizard.move_down(2)\n',
        "steps = = 2\nwizard.move_right(steps)\n",
        'if dask.facing == "a=b" wizard.move_down(2)\n',
    ],
)
def test_a_condition_with_no_colon_a_line_that_gives_a_name_or_an_equals_in_a_string_is_not(code):
    assert "new:single_equals" not in checked("by-the-statues", code)


DOORS = "if left_door.locked:\n    wizard.move_down(2)\n{}\n    wizard.move_down(2)\n"


@pytest.mark.parametrize("line", ["else right_door.locked:", "else"])
def test_an_else_given_a_condition_or_left_without_its_colon_is_told_apart(line):
    assert checked("left-or-right", DOORS.format(line)) == ["new:else_shape"]


def test_an_else_moved_in_too_far_is_an_indentation_and_not_an_else_badly_made():
    code = DOORS.format("  else:")
    assert checked("left-or-right", code) == []
    assert run_code(as_given("left-or-right"), code).error.explanation["kind"] == "indentation"


@pytest.mark.parametrize(
    ("level", "code"),
    [
        ("the-dark-tunnel", "print(wizard.position())\n"),
        ("left-or-right", "if left_door.locked():\n    wizard.move_down(2)\n"),
    ],
)
def test_an_attribute_of_the_game_called_is_told_apart(level, code):
    assert checked(level, code) == ["new:attribute_called"]


@pytest.mark.parametrize("code", ["print(wizard.position)\n", "steps = 3\nsteps()\n"])
def test_an_attribute_read_or_a_number_called_is_not(code):
    assert "new:attribute_called" not in checked("the-dark-tunnel", code)


RINGS = "def two_rings(to_second, to_next):\n    wizard.move_up(2)\n\n{}\n"


@pytest.mark.parametrize("call", ["two_rings(2)", "two_rings(2, 3, 4)"])
def test_a_function_of_the_program_called_with_another_count_is_told_apart(call):
    assert checked("the-race", RINGS.format(call)) == ["new:function_arguments"]


def test_a_method_of_the_game_or_a_class_made_with_another_count_is_its_error_s():
    found = signals_in(as_given("the-race"), "wizard.move_up(1, 2)\n")
    assert "new:function_arguments" not in found
    assert "error:arguments" in found
    made = (
        "class Fox(Familiar):\n    def __init__(self, name, color):\n        self.name = name\n"
        '        self.color = color\n\npimu = Fox("Pimu")\nwizard.cast("minka")\n'
    )
    found = signals_in(as_given("one-line-in-the-book"), made)
    assert "new:function_arguments" not in found
    assert "error:object_arguments" in found


@pytest.mark.parametrize(
    ("level", "code", "check"),
    [
        ("the-reading-room", "wizard.move_right(steps)\nsteps = 3\n", "used_before_given"),
        ("the-corridor", "move_down()\n", "action_alone"),
        ("the-fallen-book", 'book = find_nearest("book")\n', "action_alone"),
        ("the-corridor", "wizzard.move_down()\n", "unknown_object"),
        ("wennas-door", "puerta.open()\n", "unknown_object"),
    ],
)
def test_a_name_that_does_not_exist_is_told_apart_by_how_it_is_written(level, code, check):
    assert checked(level, code) == [f"new:{check}"]


@pytest.mark.parametrize("code", ["wizard.move_right(ocho)\n", "g()\n"])
def test_a_word_of_the_child_s_own_or_an_unknown_function_is_none_of_the_three(code):
    found = signals_in(as_given("the-corridor"), code)
    assert "error:unknown_name" in found
    assert not [one for one in found if one.startswith("new:")]
    # The game's own sentence, which names the word, stands alone.
    assert run_code(as_given("the-corridor"), code).failure == "own:error:unknown_name"


def test_nothing_asked_for_an_attribute_is_told_apart():
    code = 'k = wizard.find_nearest("key")\nprint(k.position)\n'
    assert checked("the-shed", code) == ["new:empty_variable"]


def test_a_find_in_the_dark_is_told_apart_and_comes_before_nothing_asked():
    code = 'k = wizard.find_nearest("key")\nprint(k.position)\n'
    assert checked("the-dark-room", code) == [
        "new:find_in_the_dark",
        "new:empty_variable",
    ]
    lit = 'wizard.cast("kirra")\n' + code
    assert checked("the-dark-room", lit) == []
    assert checked("the-shed", 'k = wizard.find_nearest("key")\n') == []


def test_a_level_to_fix_run_as_given_comes_before_every_other_check():
    fix = {**ROOM, "kind": "fix"}
    code = 'wizard.say("zelim")\n'
    assert new(code, fix, code) == [
        "new:fix_unchanged.plain",
        "new:spell_said",
        "late:given_unchanged.plain",
    ]
    assert new(code, ROOM, code) == ["new:spell_said", "late:given_unchanged.plain"]
