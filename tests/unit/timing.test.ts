import { describe, expect, it } from "vitest";
import { InvalidDurationError, Item, parseDuration, totalDuration } from "../../src/timing";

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

describe("SPEC-1 total planned duration", () => {
    it("adds up the durations of all items", () => {
        expect(totalDuration([item("a", "10:00"), item("b", "02:30")])).toBe(750);
    });

    it("leaves floated items out of the total", () => {
        expect(totalDuration([item("a", "10:00"), item("b", "02:30", true)])).toBe(600);
    });

    it("is 0 when every item is floated", () => {
        expect(totalDuration([item("a", "10:00", true)])).toBe(0);
    });
});