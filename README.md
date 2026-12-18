# Tanmoy Digital Studio — 3D Portfolio

Single-page portfolio built with React, TypeScript, Vite, React Three Fiber, Three.js and GSAP.

## Run locally

Use Node.js 20 or newer. From this folder run:

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

The production website is generated in `dist/`.

## GitHub Pages deployment

1. Upload the **contents of this folder** to the root of the `tanmoy-digital-studio` GitHub repository (the `.github` folder must also be included).
2. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
3. Push the files to the `main` branch, or run the workflow manually from **Actions**.
4. Wait for both the Build and Deploy jobs to finish successfully.

The workflow uses `npm install` because the supplied project did not contain a `package-lock.json`; this avoids the previous `npm ci` failure. For fully reproducible dependency versions, run `npm install` locally and commit the generated `package-lock.json` before future releases.

## Project content

- `src/data.ts`: studio details, services, project list, technologies and process steps.
- `src/scene/World.tsx`: Three.js scene, camera travel and 3D model animation.
- `src/ui/`: intro, navigation and page sections.
- `src/styles.css`: responsive styling and reduced-motion support.
- `public/assets/3d/`: optimized GLB models used by the browser.
- `public/sitemap.xml` and `public/robots.txt`: search engine discovery.

## Blender note

The included `.glb` files are browser-ready 3D models, not editable Blender `.blend` project files. They can be imported into Blender and replaced with new models while preserving the filenames and expected mesh names documented in `src/scene/World.tsx`. A Blender application is required to create or render native `.blend` projects and pre-rendered cinematic video files.

## Performance and accessibility

The scene reduces rendering quality on smaller/low-core devices, disables continuous animation for reduced-motion preferences, and provides a readable fallback if WebGL is unavailable. The site remains a single-page experience.
