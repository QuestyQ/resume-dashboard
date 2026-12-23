# resume-dashboard

Source of Sripal Gurijala's portfolio site: **https://questyq.github.io/resume-dashboard/**

One page with projects, experience, education and skills. The bello-api card shows live progress from that repo's current milestone, using the public GitHub API. If that request fails, the page keeps its static text.

## Editing

All the text is in `index.html`, and the look is in `styles.css`. There's no build step: GitHub Pages serves `main` as it is.

Before you push, run the checks (Node 22, no install needed):

```bash
npm test
```

The checks fail if a phone number appears on the page, if a project link goes missing, or if any content depends on JavaScript to show up. The same checks run on every pull request.

## Files

| File | What it does |
|---|---|
| `index.html` | All page content |
| `styles.css` | Layout, type and colours (light and dark) |
| `progress.js` | Fetches bello-api's open milestone and fills in the progress line |
| `tests/` | Page and progress checks (`node:test`) |
