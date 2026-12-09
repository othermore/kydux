import { describe, expect, it } from 'vitest';
import { parseRoute, routeKey } from './route';

describe("a lesson's addresses (D71, D379)", () => {
  it('names the lesson itself', () => {
    expect(parseRoute('#lesson/what-a-program-is')).toEqual({ name: 'lesson', id: 'what-a-program-is' });
  });

  it('names the whole lesson', () => {
    expect(parseRoute('#lesson/words/whole')).toEqual({ name: 'lesson', id: 'words', whole: true });
  });

  it('names the whole lesson read again from a level', () => {
    expect(parseRoute('#lesson/words/from/the-password')).toEqual({
      name: 'lesson',
      id: 'words',
      from: 'the-password',
    });
  });

  it('names the whole lesson at a page, read again from a level', () => {
    expect(parseRoute('#lesson/words/page/2/from/the-password')).toEqual({
      name: 'lesson',
      id: 'words',
      page: 2,
      from: 'the-password',
    });
  });

  it('names no lesson at a page that goes back to no level, nor a whole lesson from one', () => {
    expect(parseRoute('#lesson/words/page/2')).toEqual({ name: 'start' });
    expect(parseRoute('#lesson/words/whole/from/the-password')).toEqual({ name: 'start' });
  });

  it('gives each of the four a key of its own', () => {
    const keys = [
      '#lesson/words',
      '#lesson/words/whole',
      '#lesson/words/from/the-password',
      '#lesson/words/page/2/from/the-password',
      '#lesson/words/page/3/from/the-password',
    ].map((hash) => routeKey(parseRoute(hash)));
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys[0]).toBe('lesson/words');
    expect(keys[3]).toBe('lesson/words/page/2/from/the-password');
  });
});

describe('the other addresses', () => {
  it('name their screens', () => {
    expect(parseRoute('#level/the-gate')).toEqual({ name: 'level', id: 'the-gate' });
    expect(parseRoute('#story/the-letter')).toEqual({ name: 'story', id: 'the-letter' });
    expect(parseRoute('#map')).toEqual({ name: 'map' });
    expect(parseRoute('#settings')).toEqual({ name: 'settings' });
    expect(parseRoute('#nowhere')).toEqual({ name: 'start' });
    expect(routeKey(parseRoute('#level/the-gate'))).toBe('level/the-gate');
    expect(routeKey(parseRoute('#map'))).toBe('map');
  });
});
