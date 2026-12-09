import { describe, expect, it } from "vitest";
import { InvalidDurationError, Item, parseDuration } from "../../src/timing";

const item = (id: string, duration: string, floated = false): Item => ({
    id,
    title: `Item ${id}`,
    durationSec: parseDuration(duration),
    floated
});

describe("SPEC-4 duration input", () => {
    it.each([
        ["01:30", 90],
        ["1:30", 90],
        ["00:00", 0],
        ["59:59", 3599]
    ])("accepts %s", (input, seconds) => {
        expect(parseDuration(input)).toBe(seconds);
    });

    it.each(["90", "60:00", "1:5", "1:60", "01:30:00", "-1:30", "abc", ""])("rejects %j", (input) => {
        expect(() => parseDuration(input)).toThrow(InvalidDurationError);
    });
});