/**
 * Точка входа приложения.
 *
 * Порядок важен: сначала данные и вся динамическая разметка, затем анимации
 * появления (они навешиваются на уже готовые элементы), затем шапка и таймер.
 */

import { $, onReady } from "./lib/dom.js";
import { readSiteData } from "./lib/data.js";
import { createScheduler } from "./lib/scheduler.js";
import { computeStandings, teamMetrics } from "./lib/standings.js";
import { initTabs } from "./lib/tabs.js";
import { initBirthdays } from "./modules/birthdays.js";
import { initDashboard } from "./modules/dashboard.js";
import { initH2hMatrix } from "./modules/h2h-matrix.js";
import { initHeader } from "./modules/header.js";
import { initMatches } from "./modules/matches.js";
import { initMeta, renderStageMeta } from "./modules/meta.js";
import { initMotion } from "./modules/motion.js";
import { initStandingsTable } from "./modules/standings-table.js";
import { initStats } from "./modules/stats.js";
import { initTheme } from "./modules/theme.js";

function start() {
  const scheduler = createScheduler();

  try {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const canHover = window.matchMedia?.("(hover: hover)").matches ?? false;
    const data = readSiteData();
    initTheme();
    initMeta({ meta: data.meta, scheduler });

    const seasonLabel = data.meta?.season?.label ?? "";
    const stageSwitch = $("#stage-switch");
    let table;
    let matrix;
    function selectStage(index) {
      const stage = data.stages[index];
      if (!stage) return;
      const stageRows = computeStandings(stage.teams, stage.matches);
      initDashboard({ metrics: teamMetrics(stageRows, data.ownTeamName), rows: stageRows });
      renderStageMeta({ meta: data.meta, primary: stage, ownTeamName: data.ownTeamName });
      const label = [stage.groupName, stage.stageName, stage.code].filter(Boolean).join(", ");
      const caption = `Турнирная таблица, ${label}`;
      if (table) table.update(stageRows, caption);
      else table = initStandingsTable({ rows: stageRows, ownTeamName: data.ownTeamName, caption });
      matrix = initH2hMatrix({ rows: stageRows, matches: stage.matches, caption: `Матрица очных встреч, ${label}` });
      if (!$("#standings-panel-matrix").hidden) matrix.render();
    }
    if (stageSwitch && data.stages.length) {
      const counts = new Map();
      for (const stage of data.stages) {
        const code = stage.code || data.meta.season.code;
        const number = (counts.get(code) ?? 0) + 1;
        counts.set(code, number);
        const numeral = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][number - 1] ?? number;
        stageSwitch.add(new Option(`${code} - этап - ${numeral}`, `${code}:${stage.stageId}`));
      }
      stageSwitch.selectedIndex = data.stages.length - 1;
      stageSwitch.addEventListener("change", () => selectStage(stageSwitch.selectedIndex));
      stageSwitch.hidden = false;
    }
    selectStage(data.stages.length - 1);
    initMatches({
      ownMatches: data.ownMatches,
      ownTeamName: data.ownTeamName,
      primary: data.primary,
      scheduler,
    });
    initStats({
      players: data.players,
      caption: ["Статистика игроков", data.meta?.season?.yearLabel, seasonLabel].filter(Boolean).join(", "),
    });
    initBirthdays({ roster: data.roster, scheduler });

    initTabs($("#standings"), {
      onChange: (index) => {
        if (index === 1) {
          matrix?.render();
        }
      },
    });
    initTabs($("#matches"));
    initTabs($("#birthdays"));

    initMotion({ reduceMotion, canHover });
    initHeader({ scheduler });
    // Отметка для страховки в <head>: страница инициализирована, анимации уместны
    document.documentElement.dataset.appReady = "1";
    scheduler.start();
  } catch (error) {
    // Данные или разметка оказались неожиданными: показываем контент без анимаций
    // (класс has-js скрывает блоки .reveal до появления).
    document.documentElement.classList.remove("has-js");
    console.error("Не удалось инициализировать страницу:", error);
  }
}

onReady(start);
