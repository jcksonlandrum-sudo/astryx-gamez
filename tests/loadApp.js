import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { JSDOM, VirtualConsole } from "jsdom";

const __dirname = dirname(fileURLToPath(import.meta.url));
const HTML_PATH = join(__dirname, "..", "singlefile.html");

/**
 * Loads singlefile.html into a fresh JSDOM instance and executes its inline
 * scripts, so tests exercise the real application functions.
 *
 * Browser-only globals that the app touches at load time (fetch, analytics,
 * IntersectionObserver, service workers, alert, ...) are stubbed so the page
 * boots without network access or noisy errors. The on-disk file is never
 * modified; the stubbing happens on the in-memory copy / window only.
 *
 * @returns {{ window: Window, cleanup: () => void }}
 */
export function loadApp() {
  let html = readFileSync(HTML_PATH, "utf8");

  // Drop the external analytics <script src> so jsdom doesn't try to fetch it.
  html = html.replace(
    /<script async="" src="https:\/\/www\.googletagmanager\.com[^<]*<\/script>/,
    ""
  );

  const virtualConsole = new VirtualConsole();
  // Swallow expected boot-time errors (network fetches, etc.).
  virtualConsole.on("jsdomError", () => {});

  const dom = new JSDOM(html, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    url: "https://example.test/",
    virtualConsole,
    beforeParse(window) {
      // Network: reject so listZones() falls into its catch handler.
      window.fetch = () => Promise.reject(new Error("network disabled in tests"));

      // Observers used by the render helpers.
      window.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };

      // Service worker registration (last inline script).
      if (!window.navigator.serviceWorker) {
        Object.defineProperty(window.navigator, "serviceWorker", {
          configurable: true,
          value: { register: () => Promise.resolve() },
        });
      }

      // Misc browser APIs used by settings / data-export flows.
      window.alert = () => {};
      if (!window.URL.createObjectURL) {
        window.URL.createObjectURL = () => "blob:mock";
      }
      if (!window.URL.revokeObjectURL) {
        window.URL.revokeObjectURL = () => {};
      }
    },
  });

  return {
    window: dom.window,
    cleanup() {
      dom.window.close();
    },
  };
}
