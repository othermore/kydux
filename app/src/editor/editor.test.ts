import { EditorState } from '@codemirror/state';
import { describe, expect, it } from 'vitest';
import { leadingColumns, lineChange, lineScroll, takesWord, wordChange } from './editor';

describe("a wrapped line's hanging indent (D223)", () => {
  it("counts the line's leading spaces, a tab to the next stop of four", () => {
    expect(leadingColumns('wizard.move_up(2)')).toBe(0);
    expect(leadingColumns('    # Deberás usar move_left')).toBe(4);
    expect(leadingColumns('        broom.untie()')).toBe(8);
    expect(leadingColumns('\tx = 1')).toBe(4);
    expect(leadingColumns('  \tx = 1')).toBe(4);
    expect(leadingColumns('    ')).toBe(4);
  });
});

describe('a line brought into sight (D363, D366)', () => {
  const doc = ['wizard.move_up(3)', 'wizard.move_right(4)', 'for escoba in escobas:', '    escoba.untie()'].join('\n');
  const state = EditorState.create({ doc, selection: { anchor: 5 } });

  it('scrolls to the start of a line of the document by the least, a line of margin clear', () => {
    const scroll = lineScroll(state, 4, 22.4);
    const effects = [scroll?.effects ?? []].flat();
    expect(effects).toHaveLength(1);
    const target = effects[0]?.value as { range: { from: number; to: number }; y: string; yMargin: number };
    expect(target.range.from).toBe(state.doc.line(4).from);
    expect(target.range.to).toBe(state.doc.line(4).from);
    expect(target.y).toBe('nearest');
    expect(target.yMargin).toBe(22.4);
  });

  it('moves no selection', () => {
    const scroll = lineScroll(state, 3, 22.4);
    expect(scroll).not.toBeNull();
    expect(scroll?.selection).toBeUndefined();
    expect(state.update(scroll ?? {}).state.selection.eq(state.selection)).toBe(true);
  });

  it('does nothing for line 0 and for a line past the end', () => {
    expect(lineScroll(state, 0, 22.4)).toBeNull();
    expect(lineScroll(state, 5, 22.4)).toBeNull();
    expect(lineScroll(state, -1, 22.4)).toBeNull();
  });
});

describe('a word of the lists written in the program (D375)', () => {
  /** The program with the word written, `|` where the cursor is before and after. */
  const written = (program: string, word: string, back = 0): string => {
    const anchor = program.indexOf('|');
    const head = program.lastIndexOf('|');
    const doc = program.replaceAll('|', '');
    const state = EditorState.create({ doc, selection: { anchor, head: head === anchor ? anchor : head - 1 } });
    const after = state.update(wordChange(state, word, back)).state;
    const at = after.selection.main.head;
    expect(after.selection.main.empty).toBe(true);
    return `${after.doc.sliceString(0, at)}|${after.doc.sliceString(at)}`;
  };

  it('writes it at the cursor where a value stands: after a bracket, a comma, an operator', () => {
    expect(written('wizard.give(|)', 'wenna')).toBe('wizard.give(wenna|)');
    expect(written('libro = wizard.find_nearest(|)', '"book"')).toBe('libro = wizard.find_nearest("book"|)');
    expect(written('amiga = |', 'wenna')).toBe('amiga = wenna|');
    expect(written('wizard.move_to(pasos, |)', 'lejos')).toBe('wizard.move_to(pasos, lejos|)');
    expect(written('total = pasos + |', 'lejos')).toBe('total = pasos + lejos|');
    expect(written('if pasos <|:', 'lejos')).toBe('if pasos <lejos|:');
    expect(written('nombres = [|]', 'wenna')).toBe('nombres = [wenna|]');
  });

  it('writes it after a word that asks for a value, and a space', () => {
    expect(written('if |:', 'puerta')).toBe('if puerta|:');
    expect(written('for escoba in |:', 'escobas')).toBe('for escoba in escobas|:');
    expect(written('while not |', 'puerta')).toBe('while not puerta|');
    expect(written('    return |', 'pasos')).toBe('    return pasos|');
  });

  it('writes it on the blank line the cursor is on, with its indent', () => {
    expect(written('|', 'wizard')).toBe('wizard|');
    expect(written('wizard.move_up(2)\n|', 'wizard')).toBe('wizard.move_up(2)\nwizard|');
    expect(written('for n in ns:\n    |', 'wizard')).toBe('for n in ns:\n    wizard|');
    expect(written('for n in ns:\n|    ', 'wizard')).toBe('for n in ns:\n    wizard|');
  });

  it('writes it on a line of its own where it would be glued to what the line has', () => {
    // Where the cursor is before the child puts it anywhere: the start of the program.
    expect(written('|# Lleva a tu maga a la puerta\nwizard.move_up(2)', 'wizard')).toBe(
      '# Lleva a tu maga a la puerta\nwizard|\nwizard.move_up(2)',
    );
    expect(written('wizard.move_up(2)|', 'wizard')).toBe('wizard.move_up(2)\nwizard|');
    expect(written('    wizard.move_up(2)|\nwizard.wait()', 'wenna')).toBe('    wizard.move_up(2)\n    wenna|\nwizard.wait()');
    expect(written('wiz|ard.move_up(2)', 'wenna')).toBe('wizard.move_up(2)\nwenna|');
    expect(written('pasos = 3|', 'lejos')).toBe('pasos = 3\nlejos|');
    expect(written('wizard.|', 'wenna')).toBe('wizard.\nwenna|');
    expect(written('if pasos == 3:|', 'wizard')).toBe('if pasos == 3:\nwizard|');
    expect(written('amiga = |wenna', 'dask')).toBe('amiga = wenna\ndask|');
    expect(written('for |', 'escobas')).toBe('for \nescobas|');
  });

  it('writes it on a line of its own inside quotes and inside a comment', () => {
    expect(written('wizard.say("uno, |")', 'wenna')).toBe('wizard.say("uno, ")\nwenna|');
    expect(written('wizard.say("|")', '"book"')).toBe('wizard.say("")\n"book"|');
    expect(written('# busca el libro, |', 'wizard')).toBe('# busca el libro, \nwizard|');
  });

  it('writes it in the place of what is selected', () => {
    expect(written('wizard.give(|dask|)', 'wenna')).toBe('wizard.give(wenna|)');
    expect(written('|wizard|.wait()', 'wenna')).toBe('wenna|.wait()');
  });

  it("leaves the cursor between a function's parentheses when asked", () => {
    expect(written('|', 'volver()', 1)).toBe('volver(|)');
    expect(written('wizard.wait()|', 'volver()', 1)).toBe('wizard.wait()\nvolver(|)');
    expect(written('pasos = |', 'contar()', 1)).toBe('pasos = contar(|)');
    expect(written('wizard.give(|dask|)', 'elegir()', 1)).toBe('wizard.give(elegir(|))');
  });

  it('knows where a value stands', () => {
    expect(takesWord('x = ', '')).toBe(true);
    expect(takesWord('f(', ')')).toBe(true);
    expect(takesWord('año = ', '')).toBe(true);
    expect(takesWord('', '')).toBe(false);
    expect(takesWord('x', '')).toBe(false);
    expect(takesWord('if', '')).toBe(false);
    expect(takesWord('if ', '')).toBe(true);
    expect(takesWord('elif ', '')).toBe(true);
    expect(takesWord('cosa_if ', '')).toBe(false);
    expect(takesWord('x = ', 'año')).toBe(false);
    expect(takesWord('f()', '')).toBe(false);
    expect(takesWord('x = "a"', '')).toBe(false);
  });
});

describe("an example of the notebook's on a line of its own", () => {
  const after = (doc: string, anchor: number, text: string): string => {
    const state = EditorState.create({ doc, selection: { anchor } });
    const next = state.update(lineChange(state, text)).state;
    return `${next.doc.sliceString(0, next.selection.main.head)}|${next.doc.sliceString(next.selection.main.head)}`;
  };

  it('goes after the line of the cursor, with its indent, or on it when it is blank', () => {
    expect(after('wizard.wait()', 3, 'wizard.move_up(1)')).toBe('wizard.wait()\nwizard.move_up(1)|');
    expect(after('    wizard.wait()\nx = 1', 6, 'wizard.move_up(1)')).toBe('    wizard.wait()\n    wizard.move_up(1)|\nx = 1');
    expect(after('wizard.wait()\n', 14, 'wizard.move_up(1)')).toBe('wizard.wait()\nwizard.move_up(1)|');
  });
});
