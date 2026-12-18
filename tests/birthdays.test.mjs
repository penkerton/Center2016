import test from "node:test";
import assert from "node:assert/strict";
import { birthdayCalendar } from "../js/modules/birthdays.js";

const born = (month, day) => ({ birth: { year: 2016, month, day } });
const roster = [born(1, 1), born(12, 17), born(12, 18), born(2, 29)];

test("год от сегодняшнего дня: декабрь, Новый год, 29 февраля и последний день", () => {
  const { range, entries } = birthdayCalendar(roster, new Date("2027-12-18T10:00Z"));
  assert.equal(range, "18.12.2027 — 17.12.2028");
  assert.deepEqual(entries.map(e => [e.date, e.age, e.daysUntil]), [
    ["18.12.2027", 11, 0], ["01.01.2028", 12, 14], ["29.02.2028", 12, 73], ["17.12.2028", 12, 365],
  ]);
});

test("в полночь по Москве вчерашний именинник переходит в конец списка", () => {
  const before = birthdayCalendar(roster, new Date("2026-12-18T20:59:59Z"));
  const after = birthdayCalendar(roster, new Date("2026-12-18T21:00:00Z"));
  assert.equal(before.range, "18.12.2026 — 17.12.2027");
  assert.equal(before.entries[0].daysUntil, 0);
  assert.equal(after.range, "19.12.2026 — 18.12.2027");
  assert.equal(after.entries.at(-1).date, "18.12.2027");
  assert.equal(after.entries.at(-1).age, 11);
  assert.equal(after.entries.length, roster.length);
});
