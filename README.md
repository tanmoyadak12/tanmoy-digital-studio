# Tanmoy Digital Studio

React + TypeScript + Vite, GSAP (ScrollTrigger), Three.js, Lucide. Plain CSS (no Tailwind).

## Run locally
    npm install
    npm run dev          # http://localhost:5173
    npm run build        # type-check + production build into dist/
    npm run preview

## Your photo
Put `tanmoy.png` in the `public/` folder. It is loaded via a relative path, so it works at any GitHub Pages subpath. If missing, a labelled placeholder shows.

## Deploy on GitHub Pages
1. Push to `main`. 2. Repo Settings > Pages > Source: **GitHub Actions**. The included workflow builds and deploys.
`base: './'` in vite.config.ts keeps all assets working under `/repo-name/`.

## Contact form
No backend is faked. Without configuration, the form validates then opens the visitor's email app (mailto). For true in-page sending, create a free Formspree form and add its URL as a repo secret `VITE_FORM_ENDPOINT` (or `.env`: `VITE_FORM_ENDPOINT=https://formspree.io/f/xxxx`). It is a public form URL, not a secret key.

## Edit content
Company info, services, projects, skills: `src/data.ts`. Colours and type: top of `src/styles.css`. Logo: `Logo` in `src/App.tsx` and `public/favicon.svg`. Update the URL in `public/sitemap.xml` after deploying.
