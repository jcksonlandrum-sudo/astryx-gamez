import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { loadApp } from "./loadApp.js";

let app;
let win;

beforeEach(() => {
  app = loadApp();
  win = app.window;
});

afterEach(() => {
  app.cleanup();
});

describe("toTitleCase", () => {
  it("capitalizes the first letter of each word and lowercases the rest", () => {
    expect(win.toTitleCase("hello world")).toBe("Hello World");
  });

  it("normalizes fully uppercase and mixed-case input", () => {
    expect(win.toTitleCase("CRAZY cattle 3D")).toBe("Crazy Cattle 3d");
  });

  it("handles a single word", () => {
    expect(win.toTitleCase("racing")).toBe("Racing");
  });

  it("returns an empty string unchanged", () => {
    expect(win.toTitleCase("")).toBe("");
  });

  it("preserves inner punctuation while title-casing", () => {
    expect(win.toTitleCase("drive-mad")).toBe("Drive-mad");
  });

  it("keeps multiple spaces between words", () => {
    expect(win.toTitleCase("a  b")).toBe("A  B");
  });
});

describe("sanitizeData", () => {
  it("returns short strings unchanged", () => {
    expect(win.sanitizeData("short")).toBe("short");
  });

  it("truncates strings longer than the max length", () => {
    const input = "x".repeat(1500);
    const result = win.sanitizeData(input);
    expect(result).toBe("x".repeat(1000) + "...[truncated]");
  });

  it("respects a custom max string length", () => {
    expect(win.sanitizeData("abcdef", 3)).toBe("abc...[truncated]");
  });

  it("leaves a string exactly at the max length untouched", () => {
    const input = "y".repeat(1000);
    expect(win.sanitizeData(input)).toBe(input);
  });

  it("recursively sanitizes arrays", () => {
    const result = win.sanitizeData(["ok", "z".repeat(1200)]);
    expect(result[0]).toBe("ok");
    expect(result[1]).toBe("z".repeat(1000) + "...[truncated]");
  });

  it("recursively sanitizes nested objects", () => {
    const result = win.sanitizeData({ a: "hi", b: { c: "w".repeat(1100) } });
    expect(result.a).toBe("hi");
    expect(result.b.c).toBe("w".repeat(1000) + "...[truncated]");
  });

  it("returns small Uint8Arrays unchanged", () => {
    const bytes = new win.Uint8Array([1, 2, 3]);
    expect(win.sanitizeData(bytes)).toBe(bytes);
  });

  it("replaces oversized Uint8Arrays with a descriptive placeholder", () => {
    const bytes = new win.Uint8Array(20);
    const result = win.sanitizeData(bytes, 1000, 10);
    expect(result).toBe("[Uint8Array too large (20 bytes), truncated]");
  });

  it("passes through non-string primitives", () => {
    expect(win.sanitizeData(42)).toBe(42);
    expect(win.sanitizeData(true)).toBe(true);
    expect(win.sanitizeData(null)).toBe(null);
  });
});
