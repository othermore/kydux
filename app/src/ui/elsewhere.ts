// Who has a member the program asked of an object that lacks it (D378): among what the
// level's two lists over the editor hold, the names of Tienes, the variables that keep a
// list, whose elements have it, and the kinds of Por encontrar. The answer to the run
// names them. Pure: no DOM.

import type { ProgramLists } from '../editor/variables';
import type { LevelJson } from '../runtime/protocol';
import { type ApiTable, allows, heldObjects, keptObjects, roleOf } from './notebook';

/** Who has a member the program asked of an object that lacks it (D378). */
export interface Elsewhere {
  kind: 'action' | 'attribute';
  /** Names in *Tienes*: what the level gives, then the program's variables, as written. */
  have: string[];
  /** Variables that keep a list whose elements have it. */
  lists: string[];
  /** Kinds in *Por encontrar* whose things have it. */
  toFind: string[];
}

/** The member's sort for an object of `role`: as its role's members have it, or a
 * thing's for a thing's role that lacks it; null where neither has it. */
function sortOf(table: ApiTable, role: string, name: string): 'action' | 'attribute' | null {
  const own = table.roles[role]?.find((member) => member.name === name);
  if (own) return own.kind;
  if (!table.thing_roles.includes(role)) return null;
  return table.roles.thing?.find((member) => member.name === name)?.kind ?? null;
}

export function membersElsewhere(
  level: LevelJson,
  table: ApiTable,
  program: ProgramLists,
  receiver: string,
  name: string,
): Elsewhere | null {
  const api = (level.api as string[] | undefined) ?? [];
  // A role has the member where the level teaches it; the wizard's position is no owner.
  const has = (role: string) => role !== 'position' && allows(api, table, role, name);
  // The familiar is in Tienes once it lives, and before that as the variable the program
  // has it born into: a familiar still to be described is nobody to ask.
  const block = level.familiar as { stage?: string; living?: unknown } | undefined;
  const lives = block?.stage === 'living' && Boolean(block.living);
  const born = (variable: string) =>
    program.declared.some((chip) => chip.sort === 'variable' && chip.name === variable && chip.of !== undefined);
  const held = heldObjects(level, table).filter((object) => object.role !== 'familiar' || lives || born(object.name));
  const have = [...held, ...keptObjects(level, table, program)]
    .filter((object) => object.name !== receiver && has(object.role))
    .map((object) => ({ name: object.name, role: object.role }));
  // A list is not its elements: a list asked for the member is answered with them too.
  const lists = program.declared
    .filter((chip) => chip.sort === 'variable' && chip.thing && chip.list)
    .map((chip) => ({ name: chip.name, role: roleOf(chip.thing ?? '', table) }))
    .filter((chip) => has(chip.role));
  const toFind = program.toFind.map((kind) => ({ name: kind, role: roleOf(kind, table) })).filter((one) => has(one.role));
  if (have.length + lists.length + toFind.length === 0) return null;
  // A member is a method or an attribute by its owner (`open`: a door's method, a hole's
  // attribute): where any owner has it as a method, the owners that have it so.
  const action = [...have, ...lists, ...toFind].some((owner) => sortOf(table, owner.role, name) === 'action');
  const keep = (owners: { name: string; role: string }[]) =>
    owners.filter((owner) => !action || sortOf(table, owner.role, name) === 'action').map((owner) => owner.name);
  return { kind: action ? 'action' : 'attribute', have: keep(have), lists: keep(lists), toFind: keep(toFind) };
}
