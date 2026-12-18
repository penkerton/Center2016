/**
 * Дни рождения: список строится из состава команды, выгруженного с ФХМ
 * (поле dateOfBirth), и пересчитывается по московскому календарю.
 */

import { $, setText } from "../lib/dom.js";
import { dayNumber, escapeHtml, moscowDayNumber, moscowParts, plural } from "../lib/format.js";

const calendarDate = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC",
});
const formatDay = (number) => calendarDate.format(number * 86400000);

export function birthdayCalendar(roster, now) {
  const { year, month, day } = moscowParts(now);
  const today = dayNumber(year, month, day);
  const end = dayNumber(year + 1, month, day) - 1;
  const entries = roster.filter((entry) => entry.birth).map(({ player, birth }) => {
    // В невисокосном году dayNumber переносит 29 февраля на 1 марта.
    const thisYear = dayNumber(year, birth.month, birth.day);
    const nextYear = thisYear < today ? year + 1 : year;
    const next = dayNumber(nextYear, birth.month, birth.day);
    return { player, age: nextYear - birth.year, daysUntil: next - today, date: formatDay(next) };
  }).sort((a, b) => a.daysUntil - b.daysUntil);

  return { entries, range: `${formatDay(today)} — ${formatDay(end)}` };
}

function itemHtml({ player, age, daysUntil, date }) {
  const label = daysUntil === 0 ? "сегодня!" : `через ${daysUntil} ${plural(daysUntil, "день", "дня", "дней")}`;
  const state = daysUntil === 0 ? "today" : daysUntil <= 7 ? "soon" : "";
  const ageLabel = daysUntil === 0 ? "исполнилось" : "исполнится";
  return `<li class="bday-item upcoming ${state}">
            <span class="who">
              <strong>${escapeHtml(player)}</strong>
              <small>${ageLabel} ${age} ${plural(age, "год", "года", "лет")}</small>
            </span>
            <span class="when"><span>${date}</span><span class="in">${label}</span></span>
          </li>`;
}

export function initBirthdays({ roster, scheduler }) {
  const list = $("#bday-upcoming");
  if (!list) return null;

  let lastDayNumber = null;
  function render(now) {
    const { entries, range } = birthdayCalendar(roster, now);
    setText($("#bday-range"), range);
    list.innerHTML = entries.map(itemHtml).join("") || '<li>Данные о днях рождения недоступны</li>';
    lastDayNumber = moscowDayNumber(now);
  }

  render(new Date());

  scheduler.onMinute((now) => {
    if (moscowDayNumber(now) !== lastDayNumber) {
      render(now);
    }
  });

  return { render };
}
