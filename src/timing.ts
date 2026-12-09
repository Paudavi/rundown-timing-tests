export interface Item {
    id: string;
    title: string;
    durationSec: number;
    floated?: boolean;
}

export class InvalidDurationError extends Error {
    constructor(public readonly input: string) {
        super(`Invalid duration ${input}. Use mm:ss, up to 59:59`);
    }
}

// SPEC-4: durations are mm:ss, max 59:59
const DURATION = /^(\d{1,2}):([0-5]\d)$/;

export function parseDuration(input: string): number {
    const match = DURATION.exec(input.trim());
    if (!match) throw new InvalidDurationError(input);
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    if (minutes > 59) throw new InvalidDurationError(input);
    return minutes * 60 + seconds;
}

export function formatDuration(totalSec: number): string {
    const minutes = Math.floor(totalSec / 60);
    const seconds = totalSec % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function totalDuration(items: Item[]): number {
    return items.filter((i) => !i.floated).reduce((sum, i) => sum + i.durationSec, 0);
}

// Clock times as "HH:MM:SS" on the same day
export function parseClock(input: string): number {
    const match = /^(\d{2}):(\d{2}):(\d{2})$/.exec(input);
    if (!match) throw new Error(`Invalid click time "${input}", Use HH:MM:SS.`);
    return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
}

export function formatClock(totalSec: number): string {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export type OverUnderStatus = "over" | "under" | "exact";

export interface OverUnder {
    seconds: number,
    status: OverUnderStatus,
    color: "red" | "green" | "neutral";
}

// SPEC-2: over/under = (hard out - on air start) - total. Red when over, green when under
// Assumption: exactly on time is "exact" and neutral, the spec does not say
export function overUnder(items: Item[], onAirStart: string, hardOut: string): OverUnder {
    const available = parseClock(hardOut) - parseClock(onAirStart);
    const diff = available - totalDuration(items);
    if (diff < 0) return { seconds: -diff, status: "over", color: "red" };
    if (diff > 0) return { seconds: diff, status: "under", color: "green" };
    return { seconds: 0, status: "exact", color: "neutral" };
}

// SPEC-3: back-time = hard out - (own duration + durations of all non-floated items after it)
// Floated items get no back-time (they are excluded from timing)
export function backTimes(items: Item[], hardOut: string): Array<{ id: string; backTime: string | null }> {
    const out = parseClock(hardOut);
    let remaining = 0;
    const result: Array<{ id: string; backTime: string | null }> = [];
    for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        if (item.floated) {
            result.unshift({ id: item.id, backTime: null });
            continue;
        }
        remaining += item.durationSec;
        result.unshift({ id: item.id, backTime: formatClock(out - remaining) });
    }
    return result;
}