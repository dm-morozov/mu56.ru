const bigHeroNames = new Map([
  ["bumblebee", "Бамблби"],
  ["iron-man", "Железный человек"],
  ["optimus-prime", "Оптимус Прайм"],
]);

export function bigHeroCardName(slug: string): string | undefined {
  const name = bigHeroNames.get(slug);
  return name && `${name} + второй герой на выбор`;
}

const robotSearchNames = "роботы трансформеры";
const aliases = new Map([
  ["bumblebee", robotSearchNames],
  ["optimus-prime", robotSearchNames],
  ["ninja-turtle", "Леонардо"],
]);

/** Match the names visitors see, ignoring common typing differences. */
export function normalizeCharacterSearch(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase("ru")
    .replace(/ё/g, "е")
    .replace(/[\p{P}\p{S}\s]+/gu, " ")
    .trim();
}

export function matchesCharacterSearch(name: string, query: string, slug = ""): boolean {
  const words = normalizeCharacterSearch(query).split(" ").filter(Boolean);
  const normalizedName = normalizeCharacterSearch([name, bigHeroCardName(slug), aliases.get(slug)].join(" "));
  return words.every(word => normalizedName.includes(word));
}
