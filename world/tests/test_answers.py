"""The game's answers to the mistakes of a first variable (D349), on the course's own
wrong programs: a find kept in no variable, a search word written as a variable, and the
book kept under a name the level refuses; and a member an object lacks, said of the name
the program wrote before the dot (D378)."""

from pathlib import Path

import pytest
from kydux_world.level import Level
from kydux_world.run import run_code

LEVELS = Path(__file__).resolve().parents[2] / "content" / "levels"


def run(level: str, code: str):
    return run_code(Level.from_directory(LEVELS / level), code)


def wrong(level: str, name: str) -> str:
    return (LEVELS / level / "wrong" / name).read_text(encoding="utf-8")


def explained(result) -> dict:
    return result.error.explanation if result.error else {}


def test_open_asked_of_the_wizard_is_a_member_the_wizard_lacks():
    result = run("wennas-door", wrong("wennas-door", "open_of_the_wizard.py"))
    assert explained(result) == {
        "kind": "unknown_action",
        "params": {"object": "wizard", "name": "open"},
    }


def test_reveal_asked_of_the_wizard_with_a_find_kept_is_a_member_the_wizard_lacks():
    result = run("the-fallen-book", wrong("the-fallen-book", "reveal_of_the_wizard.py"))
    assert explained(result) == {
        "kind": "unknown_action",
        "params": {"object": "wizard", "name": "reveal"},
    }


def test_reveal_asked_of_the_wizard_with_nothing_kept_is_a_member_the_wizard_lacks():
    result = run("the-fallen-book", 'wizard.reveal("book")\n')
    assert explained(result) == {
        "kind": "unknown_action",
        "params": {"object": "wizard", "name": "reveal"},
    }


KEPT_KEY = 'k = wizard.find_nearest("key")\n'
BROOMS = 'xs = wizard.find_all("broom")\n'


@pytest.mark.parametrize(
    ("level", "code", "explanation", "line"),
    [
        (
            "the-hidden-key",
            KEPT_KEY + "k.open()\n",
            {"kind": "unknown_action", "params": {"object": "k", "name": "open"}},
            2,
        ),
        (
            "the-hidden-key",
            'wizard.find_nearest("key").open()\n',
            {"kind": "unknown_action", "params": {"object": "key", "name": "open"}},
            1,
        ),
        (
            "the-brooms-in-the-straw",
            BROOMS + "for x in xs:\n    x.move_up()\n",
            {"kind": "unknown_action", "params": {"object": "x", "name": "move_up"}},
            3,
        ),
        (
            "the-brooms-in-the-straw",
            BROOMS + "xs.reveal()\n",
            {"kind": "no_attribute", "params": {"object": "xs", "name": "reveal"}},
            2,
        ),
        (
            "the-brooms-in-the-straw",
            "pasos = 3\npasos.move_up()\n",
            {"kind": "no_attribute", "params": {"object": "pasos", "name": "move_up"}},
            2,
        ),
        (
            "the-brooms-in-the-straw",
            '"hola".open()\n',
            {"kind": "no_attribute", "params": {"name": "open"}},
            1,
        ),
        (
            "the-hidden-key",
            KEPT_KEY + "if k.is_open():\n    wizard.move_up()\n",
            {"kind": "unknown_action", "params": {"object": "k", "name": "is_open"}},
            2,
        ),
        (
            "the-hidden-key",
            KEPT_KEY + "while k.locked:\n    wizard.move_up()\n",
            {"kind": "unknown_action", "params": {"object": "k", "name": "locked"}},
            2,
        ),
    ],
)
def test_a_member_an_object_lacks_is_said_of_the_name_the_line_wrote(
    level, code, explanation, line
):
    result = run(level, code)
    assert explained(result) == explanation
    assert result.error.line == line


def test_a_search_word_as_a_variable_names_the_variable_its_find_is_kept_in():
    result = run("the-fallen-book", wrong("the-fallen-book", "search_word.py"))
    assert explained(result) == {
        "kind": "search_word_kept",
        "params": {"name": "book", "variable": "treasure"},
    }
    assert result.error.line == 2


def test_a_search_word_as_a_variable_with_nothing_kept_says_it_is_for_searching():
    result = run("the-fallen-book", "book.reveal()\n")
    assert explained(result) == {"kind": "search_word", "params": {"name": "book"}}


def test_a_name_that_is_no_search_word_is_explained_as_before_with_its_suggestion():
    result = run("the-fallen-book", "wizzard.move_left(4)\n")
    assert explained(result) == {
        "kind": "unknown_name",
        "params": {"name": "wizzard", "suggestion": "wizard"},
    }


def test_a_find_kept_in_no_variable_is_said_with_its_line():
    result = run("the-fallen-book", 'wizard.find_nearest("book")\nwizard.move_left(4)\n')
    assert result.status == "incomplete"
    assert result.advice == [{"kind": "found_not_kept", "params": {"line": 1}}]


def test_the_book_kept_under_a_refused_name_is_said_with_the_name():
    result = run("the-lost-book", wrong("the-lost-book", "kept_as_book.py"))
    assert result.status == "incomplete"
    assert result.advice == [{"kind": "variable_not_own", "params": {"name": "book"}}]


def test_the_book_kept_under_a_refused_name_and_not_picked_up_is_not_said():
    code = wrong("the-lost-book", "kept_as_book.py").replace("wizard.pick_up()\n", "")
    assert run("the-lost-book", code).advice == []


@pytest.mark.parametrize("level", ["the-fallen-book", "the-lost-book", "the-reading-room"])
def test_a_run_that_wins_carries_no_advice(level):
    result = run(level, (LEVELS / level / "solution.py").read_text(encoding="utf-8"))
    assert result.status == "won"
    assert result.advice == []
    assert "advice" not in result.to_dict()


def test_a_find_not_kept_is_no_advice_where_nothing_is_to_find():
    result = run("the-reading-room", 'wizard.find_nearest("door")\n')
    assert result.advice == []


def test_a_lesson_s_block_explains_a_name_the_program_has_not():
    """D354: the page of `a-name-for-a-value` that asks for the error knows it by its kind,
    in the level after the lesson as with no level."""
    from kydux_world.run import run_script

    code = "dulces = 12\nprint(caramelos)\n"
    in_level = run("the-reading-room", code)
    assert in_level.error.explanation == {"kind": "unknown_name", "params": {"name": "caramelos"}}
    alone = run_script(code)
    unknown = {"kind": "unknown_name", "params": {"name": "caramelos"}}
    assert alone["error"]["explanation"] == unknown


def test_an_example_gives_the_wizard_the_thing_the_code_keeps():
    """D345: the example of how a method is used names the child's own variable that keeps
    a found thing, or else a variable, never a word to search with."""
    alone = run("eldras-room", 'wizard.cast("fendra")\n')
    assert alone.error.explanation["params"]["example"] == 'wizard.cast("fendra", other_book)'
    kept = run("eldras-room", 'mine = wizard.find_nearest("book")\nwizard.cast("fendra")\n')
    assert kept.error.explanation["params"]["example"] == 'wizard.cast("fendra", mine)'
