# Portfolio visual repair notes

This update addresses the visual defects reported from the Android mobile screenshot.

## Changes
- Replaced the old low-poly floating city GLB placement with a procedural Three.js skyline: varied building heights, illuminated facade bands, a central tower, a grounded circular platform and a horizontal cyan perimeter ring.
- Removed the old edge-on city EnergyRing from the active scene, which caused the long curved line seen on mobile.
- Rebalanced the portal and planet positions and softened camera parallax and travel for a steadier cinematic path.
- Reduced mobile rendering cost (pixel ratio, star count, post-processing) while keeping the 3D scene active.
- Rebuilt the header with a compact studio wordmark, separated sound/menu controls and a proper mobile dropdown.
- Improved mobile spacing, button widths, text sizing, section panels, focus states and safe-area spacing.
- Updated GitHub Actions dependency installation to use the committed lockfile with `npm ci`.

## Validation note
The source archive was inspected and edited. A local production build/typecheck could not be completed in this environment because npm dependency downloads timed out and the available local npm cache was incomplete. Run `npm ci`, `npm run typecheck`, and `npm run build` in Termux before pushing. GitHub Actions will also run the typecheck and production build on push.
