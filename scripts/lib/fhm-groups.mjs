// ФХМ меняет ID групп и добавляет название этапа в скобках.
export function selectGroups(groups, names, stageName) {
  return names.map((name) => {
    const matches = groups.filter((group) => {
      const label = String(group?.name ?? "").trim();
      return label === name || label === `${name} (${stageName})`;
    });
    if (matches.length !== 1 || !(Number(matches[0].id) > 0)) {
      throw new Error(`Expected one valid group «${name}» in ${stageName}, found ${matches.length}`);
    }
    return matches[0];
  });
}
