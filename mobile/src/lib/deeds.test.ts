import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, createDeed, deedsByCity, editDeed, formatDay, newDeedInput, parseDeed, splitDeeds, toDay } from './deeds.ts';

test('a day stays the same day late at night and early in the morning', () => {
  assert.equal(toDay(new Date(2027, 0, 5, 0, 1)), '2027-01-05');
  assert.equal(toDay(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  assert.match(formatDay('2027-01-05', '2027-02-01'), /Jan 5, 2027/);
});

test('adding days crosses months, leap days and clock changes', () => {
  assert.equal(addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-03-14', 1), '2027-03-15');
  assert.equal(addDays('2027-11-07', -1), '2027-11-06');
});

test('near days read naturally', () => {
  assert.equal(formatDay('2027-01-01', '2027-01-01'), 'Today');
  assert.equal(formatDay('2026-12-31', '2027-01-01'), 'Yesterday');
  assert.equal(formatDay('2027-01-02', '2027-01-01'), 'Tomorrow');
});

test('editing keeps identity and trims text', () => {
  const deed = createDeed({ ...newDeedInput('2027-01-01'), title: '  Shovel snow ' });
  assert.equal(deed.title, 'Shovel snow');
  const edited = editDeed(deed, { completed: true }, new Date(2030, 0, 1));
  assert.equal(edited.id, deed.id);
  assert.equal(edited.createdAt, deed.createdAt);
  assert.notEqual(edited.updatedAt, deed.updatedAt);
  assert.equal(edited.completed, true);
});

test('planned deeds sort soonest first, done deeds newest first', () => {
  const make = (day: string, completed: boolean) => createDeed({ ...newDeedInput(day, day), completed });
  const { planned, done } = splitDeeds([
    make('2027-01-03', false),
    make('2027-01-01', false),
    make('2026-12-01', true),
    make('2026-12-09', true),
  ]);
  assert.deepEqual(planned.map((d) => d.day), ['2027-01-01', '2027-01-03']);
  assert.deepEqual(done.map((d) => d.day), ['2026-12-09', '2026-12-01']);
});

test('damaged stored data is skipped', () => {
  const deed = createDeed(newDeedInput('2027-01-01', 'Call Mum'));
  assert.deepEqual(parseDeed(JSON.stringify(deed)), deed);
  for (const bad of [null, '', '{', 'null', '{}', '{"id":"1","title":"x","createdAt":"y","day":"soon"}']) {
    assert.equal(parseDeed(bad), null);
  }
});

test('older deeds without a city still open, and cities count only done deeds', () => {
  const { city: _, ...old } = createDeed(newDeedInput('2027-01-01', 'Old'));
  assert.equal(parseDeed(JSON.stringify(old))?.city, null);
  const paris = { name: 'Paris', region: '', country: 'FR', lat: 48.85, lng: 2.35 };
  const make = (completed: boolean) => createDeed({ ...newDeedInput('2027-01-01', 'x'), city: paris, completed });
  assert.deepEqual(deedsByCity([make(true), make(true), make(false)]), [{ city: paris, count: 2 }]);
});
