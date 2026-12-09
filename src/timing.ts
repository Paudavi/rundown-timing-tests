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
    const minutes = Math.floor(totalSec/60);
    const seconds = totalSec % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2,"0")}`;
}

export function totalDuration(items: Item[]): number {
    return items.filter((i) => !i.floated).reduce((sum,i) => sum + i.durationSec, 0);
}