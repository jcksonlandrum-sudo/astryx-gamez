# Tests

Unit tests for the JavaScript in `singlefile.html`.

The app ships as a single HTML file with inline scripts and no build step, so
there was previously no test coverage. `loadApp.js` boots the real file inside
[jsdom](https://github.com/jsdom/jsdom) (stubbing network/browser APIs) and
exposes the app's global functions, so the tests exercise the actual shipped
code without modifying the file.

## Running

```bash
npm install
npm test          # run once
npm run test:watch
npm run coverage  # v8 coverage report
```

## Covered functions

- `toTitleCase`, `sanitizeData` — pure helpers
- `darkMode`, `cloakName`, `cloakIcon` — settings / tab-cloak helpers
- `closePopup`, `showContact`, `loadDMCA`, `loadPrivacy`, `tabCloak` — popup UI
