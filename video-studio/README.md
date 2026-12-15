# BooterSpace Video Studio — 2D Cartoon

This folder contains the first development version of the BooterSpace JSON-driven 2D Cartoon Animation Studio.

## Open locally

Open `index.html` in a modern browser, or serve the repository with a local static web server.

## Current prototype

- 2D Cartoon Animation is the only active video type.
- Project settings for title, orientation and frame rate.
- JSON scene editor with a sample project.
- Basic JSON validation for the project and scenes.
- Storyboard list generated from the JSON scenes.
- Browser canvas preview using temporary vector placeholder artwork.
- Download validated project JSON.

## Planned next steps

1. Define the reusable character asset format (separate body parts, expressions and poses).
2. Build the GitHub-hosted character, background and prop asset library.
3. Replace temporary preview artwork with real library assets.
4. Add animation timelines and scene transitions.
5. Add voice-over, music and sound effects controls.
6. Implement browser-based video rendering and MP4 export.

## Important constraints

- Development is isolated on the `video-studio-2d-dev` branch.
- Do not commit or merge anything into `main` without the user's explicit approval.
- No image-generation API, external AI API, or API key is part of this design.
- GitHub Pages is static hosting; rendering is intended to run in the user's browser.
