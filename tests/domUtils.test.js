import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { loadApp } from "./loadApp.js";

let app;
let win;
let doc;

beforeEach(() => {
  app = loadApp();
  win = app.window;
  doc = win.document;
});

afterEach(() => {
  app.cleanup();
});

describe("darkMode", () => {
  it("toggles the dark-mode class off then back on", () => {
    expect(doc.body.classList.contains("dark-mode")).toBe(true);
    win.darkMode();
    expect(doc.body.classList.contains("dark-mode")).toBe(false);
    win.darkMode();
    expect(doc.body.classList.contains("dark-mode")).toBe(true);
  });
});

describe("cloakName", () => {
  it("sets the document title to the provided string", () => {
    win.cloakName("My Homework");
    expect(doc.title).toBe("My Homework");
  });

  it("resets to the default title when given an empty/whitespace string", () => {
    win.cloakName("temp");
    win.cloakName("   ");
    expect(doc.title).toBe("Astryx Games");
  });
});

describe("cloakIcon", () => {
  it("sets the favicon href to the provided url", () => {
    // cloakIcon mutates (and re-appends) the first matching icon link.
    const link = doc.querySelector("link[rel~='icon']");
    win.cloakIcon("https://example.test/icon.png");
    expect(link.getAttribute("href")).toBe("https://example.test/icon.png");
  });

  it("falls back to the default favicon for an empty url", () => {
    const link = doc.querySelector("link[rel~='icon']");
    win.cloakIcon("");
    expect(link.getAttribute("href")).toBe("favicon.png");
  });
});

describe("popup helpers", () => {
  it("closePopup hides the overlay", () => {
    const overlay = doc.getElementById("popupOverlay");
    overlay.style.display = "flex";
    win.closePopup();
    expect(overlay.style.display).toBe("none");
  });

  it("showContact populates and opens the contact popup", () => {
    win.showContact();
    expect(doc.getElementById("popupTitle").textContent).toBe("Contact");
    expect(doc.getElementById("popupBody").innerHTML).toContain("Discord");
    expect(doc.getElementById("popupOverlay").style.display).toBe("flex");
  });

  it("loadDMCA populates and opens the DMCA popup", () => {
    win.loadDMCA();
    expect(doc.getElementById("popupTitle").textContent).toBe("DMCA");
    expect(doc.getElementById("popupBody").innerHTML).toContain("breadbb");
    expect(doc.getElementById("popupOverlay").style.display).toBe("flex");
  });

  it("loadPrivacy populates and opens the privacy popup", () => {
    win.loadPrivacy();
    expect(doc.getElementById("popupTitle").textContent).toBe("Privacy Policy");
    expect(doc.getElementById("popupBody").innerHTML).toContain("PRIVACY POLICY");
    expect(doc.getElementById("popupOverlay").style.display).toBe("flex");
  });

  it("tabCloak opens the tab-cloak popup with title and icon inputs", () => {
    win.tabCloak();
    expect(doc.getElementById("popupTitle").textContent).toBe("Tab Cloak");
    const body = doc.getElementById("popupBody").innerHTML;
    expect(body).toContain("Set Tab Title");
    expect(body).toContain("Set Tab Icon");
    expect(doc.getElementById("popupOverlay").style.display).toBe("flex");
  });
});
