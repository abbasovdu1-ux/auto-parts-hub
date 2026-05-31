type SearchableProduct = {
  name: string;
  category?: string | null;
  synonyms?: string | null;
  description?: string | null;
};

export function normalizeSearchText(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase().trim();
}

export function productMatchesQuery(product: SearchableProduct, query: string) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const haystack = normalizeSearchText(
    [product.name, product.category, product.synonyms, product.description].filter(Boolean).join(" ")
  );

  return tokens.every((token) => haystack.includes(token));
}
