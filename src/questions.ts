// The home page: each question, and the posts and projects filed under it.
// `post` is a blog file name without .md; `project` is a projects file name without .md.
// `label` replaces the title on the card (by default, the title up to its first colon).
// A post listed nowhere here shows under "More writing" at the bottom of the home page.
export type QuestionItem = { post: string; label?: string } | { project: string; label?: string };

export const QUESTIONS: { q: string; items: QuestionItem[] }[] = [
  {
    q: "Why do strangers cooperate?",
    items: [
      { post: "2026-11-26-cooperation-across-layers" },
      { post: "2026-11-26-noise-forgiveness-extortion" },
      { post: "2024-01-20-cooperative-strategies", label: "Dominance of Cooperative Strategies" },
    ],
  },
  {
    q: "How does a child meet a new word?",
    items: [{ project: "little-language-club" }],
  },
  {
    q: "What could early education look like?",
    items: [{ post: "2026-11-28-eastside-montessori-sites" }, { project: "stream-montessori" }],
  },
  {
    q: "How can we organize our experience of the world?",
    items: [{ post: "2024-01-23-olfactory-maps" }],
  },
];
