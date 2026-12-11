const stopWords = new Set('a an and the of to for on in with by at from as is are be or'.split(' '));

function tokenize(text: string) {
  return text.toLowerCase().split(/[^a-z0-9+#.]+/)
    .map((word) => word.replace(/(es|s)$/, ''))
    .filter((word) => word.length > 1 && !stopWords.has(word));
}

export function createBm25(texts: string[]) {
  const documentFrequency = new Map<string, number>();
  let totalLength = 0;
  const documents = texts.map((text) => {
    const tokens = tokenize(text);
    const terms = new Map<string, number>();
    for (const term of tokens) terms.set(term, (terms.get(term) ?? 0) + 1);
    for (const term of terms.keys()) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
    totalLength += tokens.length;
    return { terms, length: tokens.length };
  });
  const averageLength = totalLength / documents.length;
  return (query: string) => {
    const terms = tokenize(query);
    return documents.map((document) => terms.reduce((score, term) => {
      const frequency = document.terms.get(term);
      if (!frequency) return score;
      const df = documentFrequency.get(term)!;
      const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5));
      return score + idf * frequency * 2.2 / (frequency + 1.2 * (0.25 + 0.75 * document.length / averageLength));
    }, 0));
  };
}
