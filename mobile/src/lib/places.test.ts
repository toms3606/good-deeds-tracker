import assert from 'node:assert/strict';
import { test } from 'node:test';
import { googleCalendarUrl, icsFile, monthWeeks, shiftMonth } from './calendar.ts';
import { cityLabel, nearestCity, searchCities } from './places.ts';

test('finds the nearest city, and nothing at sea', () => {
  assert.equal(cityLabel(nearestCity(36.974, -122.03)!), 'Santa Cruz, CA');
  assert.equal(cityLabel(nearestCity(48.86, 2.34)!), 'Paris, France');
  assert.equal(nearestCity(0, -140), null);
});

test('city search accepts states, commas and missing accents', () => {
  assert.equal(cityLabel(searchCities('portland me')[0]), 'Portland, ME');
  assert.equal(cityLabel(searchCities('Portland, OR')[0]), 'Portland, OR');
  assert.equal(searchCities('sao paulo')[0].country, 'BR');
  assert.deepEqual(searchCities('p'), []);
});

test('months start on the right weekday and roll over years', () => {
  const jan = monthWeeks({ year: 2027, month: 1 });
  assert.equal(jan[0].indexOf('2027-01-01'), 5); // a Friday
  assert.equal(jan.flat().filter(Boolean).length, 31);
  assert.equal(monthWeeks({ year: 2028, month: 2 }).flat().filter(Boolean).length, 29);
  assert.deepEqual(shiftMonth({ year: 2027, month: 1 }, -1), { year: 2026, month: 12 });
  assert.deepEqual(shiftMonth({ year: 2026, month: 12 }, 1), { year: 2027, month: 1 });
});

test('calendar exports are all-day, escaped and leave out who was helped', () => {
  const deed = {
    id: 'a1', title: 'Rake leaves, sweep & tidy', day: '2027-01-31', notes: 'Bring gloves;\nand bags',
    updatedAt: '2027-01-01T10:00:00.123Z', recipient: 'Mrs Lee',
  };
  const url = googleCalendarUrl(deed);
  assert.ok(url.includes('dates=20270131/20270201') && url.includes('sweep%20%26%20tidy'));
  const ics = icsFile(deed).replace(/\r\n /g, '');
  assert.ok(ics.includes('DTEND;VALUE=DATE:20270201\r\n'));
  assert.ok(ics.includes('SUMMARY:Rake leaves\\, sweep & tidy\r\n'));
  assert.ok(ics.includes('DESCRIPTION:Bring gloves\\;\\nand bags\r\n'));
  assert.ok(ics.includes('DTSTAMP:20270101T100000Z'));
  assert.ok(!(url + ics).includes('Lee'));
});
