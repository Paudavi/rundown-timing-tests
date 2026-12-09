import { describe, expect, it } from "vitest";
import { backTimes, InvalidDurationError, Item, overUnder, parseDuration, totalDuration } from "../../src/timing";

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

describe("SPEC-2 over/under", () => {
    const show = { start: "18:00:00", hardOut: "18:30:00" }; // 30:00 available

    it("is exact and neutral when the total matches the available time", () => {
        const items = [item("a", "10:00"), item("b", "10:00"), item("c", "10:00")];
        expect(overUnder(items, show.start, show.hardOut)).toEqual({ seconds: 0, status: "exact", color: "neutral" });
    });

    it("is over and red when the total is 1 second too long", () => {
        const items = [item("a", "10:01"), item("b", "10:00"), item("c", "10:00")];
        expect(overUnder(items, show.start, show.hardOut)).toEqual({ seconds: 1, status: "over", color: "red" });
    });

    it("is under and green when the total is 1 second short", () => {
        const items = [item("a", "09:59"), item("b", "10:00"), item("c", "10:00")];
        expect(overUnder(items, show.start, show.hardOut)).toEqual({ seconds: 1, status: "under", color: "green" });
    });

    it("goes back under when an item is floated", () => {
        const items = [item("a", "10:00"), item("b", "10:00", true), item("c", "10:45")];
        expect(overUnder(items, show.start, show.hardOut)).toEqual({ seconds: 555, status: "under", color: "green" });
    });
});

describe("SPEC-3 back-time", () => {
    it("counts back from the hard out using each item and the items after it", () => {
        const items = [item("a", "10:00"), item("b", "10:00"), item("c", "10:00")];
        expect(backTimes(items, "18:30:00")).toEqual([
            { id: "a", backTime: "18:00:00" },
            { id: "b", backTime: "18:10:00" },
            { id: "c", backTime: "18:20:00" },
        ]);
    });

    it("gives floated items no back-time and leaves them out of the others", () => {
        const items = [item("a", "10:00"), item("b", "05:00", true), item("c", "10:00")];
        expect(backTimes(items, "18:30:00")).toEqual([
            { id: "a", backTime: "18:10:00" },
            { id: "b", backTime: null },
            { id: "c", backTime: "18:20:00" },
        ]);
    });
});