import { describe, it, expect } from "vitest";
import { parseDelayMs, normalizeDelayValue } from "./delay-parse.js";

describe("parseDelayMs", () => {
  describe("simple formats", () => {
    it("parses seconds", () => {
      expect(parseDelayMs("30s")).toBe(30 * 1000);
      expect(parseDelayMs("1s")).toBe(1000);
      expect(parseDelayMs("90s")).toBe(90 * 1000);
    });

    it("parses minutes", () => {
      expect(parseDelayMs("5m")).toBe(5 * 60 * 1000);
      expect(parseDelayMs("1m")).toBe(60 * 1000);
      expect(parseDelayMs("30m")).toBe(30 * 60 * 1000);
    });

    it("parses hours", () => {
      expect(parseDelayMs("2h")).toBe(2 * 60 * 60 * 1000);
      expect(parseDelayMs("1h")).toBe(60 * 60 * 1000);
      expect(parseDelayMs("24h")).toBe(24 * 60 * 60 * 1000);
    });

    it("parses days", () => {
      expect(parseDelayMs("1d")).toBe(24 * 60 * 60 * 1000);
      expect(parseDelayMs("7d")).toBe(7 * 24 * 60 * 60 * 1000);
    });

    it("parses plain numbers as seconds", () => {
      expect(parseDelayMs("30")).toBe(30 * 1000);
      expect(parseDelayMs("90")).toBe(90 * 1000);
      expect(parseDelayMs("3600")).toBe(3600 * 1000);
    });
  });

  describe("compound formats", () => {
    it("parses hours and minutes", () => {
      expect(parseDelayMs("1h30m")).toBe((1 * 60 + 30) * 60 * 1000);
      expect(parseDelayMs("2h15m")).toBe((2 * 60 + 15) * 60 * 1000);
    });

    it("parses minutes and seconds", () => {
      expect(parseDelayMs("5m30s")).toBe((5 * 60 + 30) * 1000);
      expect(parseDelayMs("1m15s")).toBe((1 * 60 + 15) * 1000);
    });

    it("parses hours, minutes, and seconds", () => {
      expect(parseDelayMs("1h30m15s")).toBe(
        (1 * 60 * 60 + 30 * 60 + 15) * 1000
      );
    });

    it("parses days and hours", () => {
      expect(parseDelayMs("1d12h")).toBe((24 + 12) * 60 * 60 * 1000);
    });
  });

  describe("case insensitivity", () => {
    it("accepts uppercase units", () => {
      expect(parseDelayMs("30S")).toBe(30 * 1000);
      expect(parseDelayMs("5M")).toBe(5 * 60 * 1000);
      expect(parseDelayMs("2H")).toBe(2 * 60 * 60 * 1000);
      expect(parseDelayMs("1D")).toBe(24 * 60 * 60 * 1000);
    });

    it("accepts mixed case", () => {
      expect(parseDelayMs("1H30M")).toBe((1 * 60 + 30) * 60 * 1000);
    });
  });

  describe("whitespace handling", () => {
    it("trims leading and trailing whitespace", () => {
      expect(parseDelayMs("  30m  ")).toBe(30 * 60 * 1000);
      expect(parseDelayMs("\t5m\t")).toBe(5 * 60 * 1000);
    });
  });

  describe("invalid inputs", () => {
    it("returns null for empty string", () => {
      expect(parseDelayMs("")).toBeNull();
      expect(parseDelayMs("   ")).toBeNull();
    });

    it("returns null for invalid format", () => {
      expect(parseDelayMs("abc")).toBeNull();
      expect(parseDelayMs("30x")).toBeNull();
      expect(parseDelayMs("m30")).toBeNull();
    });

    it("returns null for zero or negative values", () => {
      expect(parseDelayMs("0s")).toBeNull();
      expect(parseDelayMs("0")).toBeNull();
    });
  });
});

describe("normalizeDelayValue", () => {
  describe("number input", () => {
    it("returns milliseconds for values >= 1000", () => {
      expect(normalizeDelayValue(1800000)).toBe(1800000); // 30 min in ms
      expect(normalizeDelayValue(3600000)).toBe(3600000); // 1 hour in ms
    });

    it("converts seconds to milliseconds for values < 1000", () => {
      expect(normalizeDelayValue(30)).toBe(30 * 1000); // 30 sec
      expect(normalizeDelayValue(60)).toBe(60 * 1000); // 1 min
      expect(normalizeDelayValue(90)).toBe(90 * 1000); // 1.5 min
    });

    it("returns null for invalid numbers", () => {
      expect(normalizeDelayValue(0)).toBeNull();
      expect(normalizeDelayValue(-1)).toBeNull();
      expect(normalizeDelayValue(Infinity)).toBeNull();
      expect(normalizeDelayValue(NaN)).toBeNull();
    });
  });

  describe("string input", () => {
    it("delegates to parseDelayMs", () => {
      expect(normalizeDelayValue("30m")).toBe(30 * 60 * 1000);
      expect(normalizeDelayValue("2h")).toBe(2 * 60 * 60 * 1000);
      expect(normalizeDelayValue("1d")).toBe(24 * 60 * 60 * 1000);
    });
  });

  describe("invalid types", () => {
    it("returns null for other types", () => {
      expect(normalizeDelayValue(null)).toBeNull();
      expect(normalizeDelayValue(undefined)).toBeNull();
      expect(normalizeDelayValue({} as unknown)).toBeNull();
      expect(normalizeDelayValue([] as unknown)).toBeNull();
    });
  });
});
