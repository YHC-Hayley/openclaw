/**
 * Delay parsing utilities for cron schedule.
 *
 * Supports parsing delay strings like "30s", "5m", "2h", "1d" into milliseconds.
 * This allows agents to specify relative delays without calculating timestamps.
 */

/**
 * Parses a delay string into milliseconds.
 *
 * Supported formats:
 * - "30s" - 30 seconds
 * - "5m" - 5 minutes
 * - "2h" - 2 hours
 * - "1d" - 1 day
 * - "1h30m" - 1 hour 30 minutes
 * - "90" - just a number (treated as seconds)
 *
 * @param input - The delay string to parse
 * @returns The delay in milliseconds, or null if invalid
 *
 * @example
 * parseDelayMs("30s") // 30000
 * parseDelayMs("5m") // 300000
 * parseDelayMs("2h") // 7200000
 * parseDelayMs("1d") // 86400000
 * parseDelayMs("1h30m") // 5400000
 * parseDelayMs("90") // 90000
 */
export function parseDelayMs(input: string): number | null {
  if (!input || typeof input !== "string") {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  // Handle simple format: "90" (just seconds)
  if (/^\d+$/.test(trimmed)) {
    const seconds = parseInt(trimmed, 10);
    if (seconds > 0) {
      return seconds * 1000;
    }
    return null;
  }

  // Handle compound format like "1h30m"
  let totalMs = 0;
  const compoundPattern = /(\d+)(s|m|h|d)/gi;
  let match;
  let hasMatch = false;

  while ((match = compoundPattern.exec(trimmed)) !== null) {
    hasMatch = true;
    const value = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();

    switch (unit) {
      case "s":
        totalMs += value * 1000;
        break;
      case "m":
        totalMs += value * 60 * 1000;
        break;
      case "h":
        totalMs += value * 60 * 60 * 1000;
        break;
      case "d":
        totalMs += value * 24 * 60 * 60 * 1000;
        break;
    }
  }

  if (!hasMatch || totalMs <= 0) {
    return null;
  }

  return totalMs;
}

/**
 * Validates and normalizes a delay value.
 *
 * Accepts either:
 * - A number (treated as milliseconds if >= 1000, else treated as seconds)
 * - A delay string like "30s", "5m", "2h", "1d"
 *
 * @param delay - The delay value to normalize
 * @returns The delay in milliseconds, or null if invalid
 */
export function normalizeDelayValue(delay: unknown): number | null {
  if (typeof delay === "number") {
    if (!Number.isFinite(delay) || delay <= 0) {
      return null;
    }
    // If the number is small (< 1000), treat as seconds for convenience
    // This allows users to pass 30 meaning 30 seconds
    return delay >= 1000 ? delay : delay * 1000;
  }

  if (typeof delay === "string") {
    return parseDelayMs(delay);
  }

  return null;
}
