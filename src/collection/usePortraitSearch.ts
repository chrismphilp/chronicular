import { useMemo, useState } from "react";
import { searchText, type Portrait } from "./portraits";

export function usePortraitSearch(portraits: Portrait[]) {
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("");

  const term = searchText(query);
  const filtering = Boolean(letter || term);
  const letters = useMemo(
    () => new Set(portraits.map(({ search }) => search.charAt(0).toUpperCase())),
    [portraits]
  );

  const matches = useMemo(() => {
    if (letter) {
      return portraits.filter(({ search }) => search.startsWith(letter.toLowerCase()));
    }

    if (term) {
      return portraits.filter(({ search }) => search.includes(term));
    }

    return portraits;
  }, [portraits, letter, term]);

  function searchByName(value: string) {
    setLetter("");
    setQuery(value);
  }

  function filterByLetter(initial: string) {
    setQuery("");
    setLetter(initial);
  }

  const controls = { query, filtering, letter, letters, searchByName, filterByLetter };

  return { controls, matches, filterKey: `${letter}/${term}` };
}
