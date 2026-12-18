import test from "node:test";
import assert from "node:assert/strict";
import { selectGroups } from "../scripts/lib/fhm-groups.mjs";

test("группы ФХМ выбираются независимо от ID и суффикса этапа", () => {
  const names = ["Группа Б", "Группа В"];
  const first = [{ id: 312, name: "Группа Б" }, { id: 315, name: "Группа В" }];
  const second = [
    { id: 404, name: "Группа В (Второй этап)" },
    { id: 401, name: "Группа Б (Второй этап)" },
  ];
  assert.deepEqual(selectGroups(first, names, "Первый этап"), first);
  assert.deepEqual(selectGroups(second, names, "Второй этап").map(g => g.id), [401, 404]);
  assert.throws(() => selectGroups([], names, "Второй этап"), /Группа Б/);
  assert.throws(() => selectGroups([...first, ...first], names, "Первый этап"), /Группа Б/);
});
