/**
 * Deterministic word-budget pagination for the E-Reader.
 *
 * Chosen over DOM measurement on purpose: it is SSR-stable (no layout
 * reads, no reflow, no pagination shift after hydration) and it makes a
 * bookmark's {chapter, page} address stable across devices. Pages are
 * built at paragraph boundaries; a paragraph longer than ~1.6× the budget
 * is split at sentence boundaries so no page is a wall of text.
 */
export function paginateChapter(paragraphs: string[], wordsPerPage: number): string[][] {
  const pages: string[][] = [];
  let current: string[] = [];
  let currentWords = 0;

  const flush = () => {
    if (current.length) pages.push(current);
    current = [];
    currentWords = 0;
  };

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean).length;
    if (words > wordsPerPage * 1.6) {
      // Long paragraph: flush, then split into sentence chunks.
      flush();
      const sentences = para.match(/[^.!?…]+[.!?…]+["'”’)]*\s*/g) ?? [para];
      let chunk: string[] = [];
      let chunkWords = 0;
      for (const s of sentences) {
        const sw = s.split(/\s+/).filter(Boolean).length;
        if (chunkWords + sw > wordsPerPage && chunk.length) {
          pages.push([chunk.join("").trim()]);
          chunk = [];
          chunkWords = 0;
        }
        chunk.push(s);
        chunkWords += sw;
      }
      if (chunk.length) pages.push([chunk.join("").trim()]);
      continue;
    }
    if (currentWords + words > wordsPerPage && current.length) flush();
    current.push(para);
    currentWords += words;
  }
  flush();
  return pages.length ? pages : [[""]];
}
