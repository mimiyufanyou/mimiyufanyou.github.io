# mimiyufanyou.com

Personal site, built with [Astro](https://astro.build). Replaces the old Jekyll site and keeps its look (The Plain theme) and its addresses.

```bash
npm install
npm run dev      # http://localhost:4321 — drafts show here
npm run build    # static site in dist/ — drafts left out
```

- Blog posts: `src/content/blog/*.md` (file name = URL, same as the old Jekyll site)
- Projects: `src/content/projects/*.md` (`order` sorts them; `draft: true` keeps one off the live site)
- Interactive Plotly/Folium charts: `public/charts/*.html`, embedded with `<figure class="chart"><iframe …>`
- Shared words and links: `src/site.ts`
- Analysis behind posts: `analysis/` (Python). Part 2 of the Prisoner's Dilemma post:
  `pip install axelrod plotly`, then `python analysis/ipd_part2.py` (simulations → `analysis/results/`)
  and `python analysis/ipd_part2_charts.py` (charts → `public/charts/ipd2_*.html`)
- Multilayer post: `python analysis/multilayer.py` (lattice sweeps → `analysis/results/multilayer.json`, ~20+ min, 4 processes)
  and `python analysis/multilayer_charts.py` (charts → `public/charts/ml_*.html`). Model in `analysis/lattice.py`.
- Paper map (`/papers/`): the page is `public/papers/`. `python3 -I analysis/papers/build.py` rebuilds
  `public/papers/data/*.json` from `analysis/papers/seeds.txt` (Semantic Scholar and arXiv, no key; fetches are
  cached in `analysis/papers/cache/`, which is not in git). The page is marked `noindex` while it is a trial.
