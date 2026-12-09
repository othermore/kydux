import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readVariables } from '../editor/variables';
import type { LevelJson } from '../runtime/protocol';
import { type Elsewhere, membersElsewhere } from './elsewhere';
import type { ApiMember, ApiTable } from './notebook';

/** A role's members, its actions and its attributes, as kydux_world.api has them. */
function role(actions: string[], attributes: string[]): ApiMember[] {
  return [
    ...actions.map((name): ApiMember => ({ name, kind: 'action', example: `x.${name}()` })),
    ...attributes.map((name): ApiMember => ({ name, kind: 'attribute', example: `x.${name}` })),
  ];
}

const TABLE: ApiTable = {
  roles: {
    wizard: role(
      ['move_right', 'move_left', 'move_up', 'move_down', 'say', 'wait', 'pick_up', 'find_nearest', 'find_item', 'find_all', 'has', 'give', 'cast', 'sleep', 'distance_to'],
      ['position', 'facing', 'items', 'flying'],
    ),
    thing: role(['distance_to', 'reveal'], ['kind', 'name', 'position']),
    door: role(['distance_to', 'reveal', 'open'], ['kind', 'name', 'position', 'locked', 'sealed', 'password', 'is_open']),
    key: role(['distance_to', 'reveal'], ['kind', 'name', 'position']),
    hole: role(['distance_to', 'reveal'], ['kind', 'name', 'position', 'open', 'closed']),
    broom: role(['distance_to', 'reveal', 'untie'], ['kind', 'name', 'position', 'knotted']),
    teacher: role(['distance_to', 'can_see'], ['kind', 'name', 'position', 'facing']),
    friend: role([], []),
    familiar: role(['move_up', 'move_down', 'move_left', 'move_right', 'pick_up'], ['name', 'color', 'position']),
    plate: role([], ['position']),
    position: role([], ['x', 'y']),
  },
  thing_roles: ['thing', 'door', 'key', 'hole', 'broom'],
};

function level(id: string): LevelJson {
  return JSON.parse(readFileSync(new URL(`../../../content/levels/${id}/level.json`, import.meta.url), 'utf8')) as LevelJson;
}

/** Who has `name`, asked of `receiver` in `code` at the level `id`. */
function elsewhere(id: string, code: string, receiver: string, name: string): Elsewhere | null {
  const shown = level(id);
  return membersElsewhere(shown, TABLE, readVariables(code, shown), receiver, name);
}

const KEY = 'k = wizard.find_nearest("key")\n';

describe('who has a member an object lacks (D378)', () => {
  it.each([
    // [level, code, receiver, member, have, lists, toFind]
    ['the-gate', 'wizard.open()', 'wizard', 'open', null],
    ['the-hidden-key', 'wizard.reveal()', 'wizard', 'reveal', [['door'], [], ['key']]],
    ['the-hidden-key', `${KEY}wizard.reveal()`, 'wizard', 'reveal', [['door', 'k'], [], []]],
    ['the-hidden-key', `${KEY}k.open()`, 'k', 'open', [['door'], [], []]],
    ['the-hidden-key', `${KEY}k.pick_up()\nk.move_up()`, 'k', 'move_up', [['wizard'], [], []]],
    ['the-hidden-key', `${KEY}k.locked`, 'k', 'locked', null],
    [
      'the-fallen-book',
      'treasure = wizard.find_nearest("book")\nwizard.reveal(treasure)',
      'wizard',
      'reveal',
      [['treasure'], [], []],
    ],
    ['wennas-door', 'wizard.open()', 'wizard', 'open', [['door'], [], []]],
    ['wennas-door', 'door.move_up(2)', 'door', 'move_up', [['wizard'], [], []]],
    ['the-three-doors', 'wizard.open()', 'wizard', 'open', [[], [], ['door']]],
    ['the-three-doors', 'ds = wizard.find_all("door")\nwizard.open()', 'wizard', 'open', [[], ['ds'], []]],
    ['the-brooms-in-the-straw', 'bs = wizard.find_all("broom")\nwizard.untie()', 'wizard', 'untie', [[], ['bs'], []]],
    ['the-nearest-broom', 'b = wizard.find_nearest("broom")\nwizard.untie()', 'wizard', 'untie', [['b'], [], []]],
    ['past-the-teacher', 'dask.move_up()', 'dask', 'move_up', [['wizard'], [], []]],
    ['past-the-teacher', 'dask.say("hola")', 'dask', 'say', null],
    ['past-the-teacher', 'wizard.can_see(dask)', 'wizard', 'can_see', null],
  ] as [string, string, string, string, [string[], string[], string[]] | null][])(
    'at %s, %j asked of %s: %s',
    (id, code, receiver, name, owners) => {
      const found = elsewhere(id, code, receiver, name);
      if (owners === null) expect(found).toBeNull();
      else expect(found).toEqual({ kind: 'action', have: owners[0], lists: owners[1], toFind: owners[2] });
    },
  );

  it("says the hole's open an attribute, and a door's a method", () => {
    expect(elsewhere('the-opening-hole', 'wizard.open()', 'wizard', 'open')).toEqual({
      kind: 'attribute',
      have: ['hole'],
      lists: [],
      toFind: [],
    });
    expect(elsewhere('wennas-door', 'wizard.open()', 'wizard', 'open')?.kind).toBe('action');
  });

  it('keeps the owners of a method where some owner has it as an attribute', () => {
    const both: LevelJson = {
      id: 'both',
      things: [
        { kind: 'door', id: 'door' },
        { kind: 'hole', id: 'hole' },
      ],
      api: ['door.open', 'hole.open'],
    };
    expect(membersElsewhere(both, TABLE, readVariables('wizard.open()', both), 'wizard', 'open')).toEqual({
      kind: 'action',
      have: ['door'],
      lists: [],
      toFind: [],
    });
  });

  it('leaves the receiver out of what the program has, by its name', () => {
    expect(elsewhere('wennas-door', 'door.open()', 'door', 'open')).toBeNull();
    expect(elsewhere('the-hidden-key', `${KEY}k.reveal()`, 'k', 'reveal')).toEqual({
      kind: 'action',
      have: ['door'],
      lists: [],
      toFind: [],
    });
  });

  it("answers a list asked for its elements' member with the list itself", () => {
    expect(elsewhere('the-brooms-in-the-straw', 'bs = wizard.find_all("broom")\nbs.untie()', 'bs', 'untie')).toEqual({
      kind: 'action',
      have: [],
      lists: ['bs'],
      toFind: [],
    });
  });

  it('names the familiar once it lives, and before that by the variable it is born into', () => {
    const FOX = 'class Fox(Familiar):\n    pass\n';
    // Still to be described: nobody to ask.
    expect(elsewhere('the-name-and-the-colour', `${FOX}wizard.color`, 'wizard', 'color')).toBeNull();
    expect(elsewhere('the-name-and-the-colour', `${FOX}f = Fox()\nwizard.color`, 'wizard', 'color')).toEqual({
      kind: 'attribute',
      have: ['f'],
      lists: [],
      toFind: [],
    });
    // Born into the level's own name for it, or into another: one name, the program's.
    for (const variable of ['pimu', 'zorro']) {
      expect(
        elsewhere('out-of-the-circle', `${FOX}${variable} = Fox("Pimu", "red")\nmoon.move_up()`, 'moon', 'move_up'),
      ).toEqual({ kind: 'action', have: [variable], lists: [], toFind: [] });
    }
    expect(elsewhere('out-of-the-circle', `${FOX}moon.move_up()`, 'moon', 'move_up')).toBeNull();
    // Living: the level gives it, as Tienes shows it.
    expect(elsewhere('orlas-orders', 'moon.move_up()', 'moon', 'move_up')).toEqual({
      kind: 'action',
      have: ['pimu'],
      lists: [],
      toFind: [],
    });
  });

  it("never names the wizard's position as an owner", () => {
    expect(elsewhere('the-brooms-in-the-straw', 'bs = wizard.find_all("broom")\nbs.x', 'bs', 'x')).toBeNull();
    expect(elsewhere('the-brooms-in-the-straw', 'wizard.x', 'wizard', 'x')).toBeNull();
  });
});
