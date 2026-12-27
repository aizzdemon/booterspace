# BooterSpace Video Studio — 2D Cartoon

A static, browser-based 2D cartoon animation editor. All rendering runs locally in the browser; no image-generation API, paid rendering service, API key, or backend is required.

## Open

Open `index.html` through GitHub Pages or a local static web server. A modern desktop Chrome or Edge browser is recommended for recording.

## Implemented in the current development build

- JSON project editor, sample project, validation and JSON download.
- Scene storyboard generated from JSON.
- Reusable farmer character renderer loaded from `characters/character-rig.js` and `characters/character-renderer.js`.
- Canvas scene preview with farm backgrounds and scene narration text.
- Timeline scrubber, play, pause, stop and automatic scene progression.
- Animated pose loops for wave, walk/run, point, thinking, dig/work, arms-out and jump.
- Upload one local audio file and preview it with the animation.
- Browser recording/export to WebM using Canvas capture and MediaRecorder.

## JSON shape

```json
{
  "video": {
    "title": "The Little Farmer",
    "type": "2d-cartoon",
    "orientation": "9:16",
    "fps": 30
  },
  "scenes": [
    {
      "id": "scene-01",
      "title": "A New Morning",
      "duration": 5,
      "background": "farm-morning",
      "characters": [
        {
          "asset": "american-farmer",
          "action": "wave",
          "position": "center",
          "scale": 1
        }
      ],
      "narration": "A new day begins on the farm."
    }
  ]
}
```

Supported initial actions: `idle`, `wave`, `walk`, `run`, `point`, `thinking`, `dig` / `working`, `arms-out`, `jump`. Character positions: `left`, `center`, `right`, or explicit numeric `x` and `y`. Character `scale` is optional.

## Current limitations — not yet complete

- Export is WebM, not MP4. MP4 encoding/muxing is not included in this static build.
- Audio upload supports a single local audio file; narration text is displayed as captions and is not automatically converted to speech.
- The uploaded audio is recorded only when the browser exposes audio capture from the media element.
- Scene transitions, a multi-track editing timeline, camera-angle rigs, a full character/prop library, automatic TTS, and advanced action choreography are not implemented yet.
- Export needs a modern browser with Canvas capture and MediaRecorder support. Keep the Studio tab open during recording.
- The current build has been syntax-checked; test recording and playback in the target browser before treating it as production-ready.

## Branch safety

- Active development branch: `video-studio-2d-dev`.
- Do not commit or merge changes into `main` without the user's explicit approval.
