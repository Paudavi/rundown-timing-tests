import express from "express";
import { backTimes, formatDuration, InvalidDurationError, Item, overUnder, parseDuration, totalDuration } from "./timing";

interface ItemInput {
    id: string;
    title: string;
    duration: string;
    floated?: boolean;
}

export function createApp() {
    const app = express();
    app.use(express.json());

    app.post("/timing", (req, res) => {
        const { onAirStart, hardOut, items } = req.body as { onAirStart: string; hardOut: string; items: ItemInput[] };
        if (!onAirStart || !hardOut || !Array.isArray(items)) {
            return res.status(400).json({ error: "onAirStart, hardOut and items are required" });
        }
        try {
            const parsed: Item[] = items.map((i) => ({
                id: i.id,
                title: i.title,
                floated: Boolean(i.floated),
                durationSec: parseDuration(i.duration)
            }));
            const ou = overUnder(parsed, onAirStart, hardOut);
            return res.json({
                total: formatDuration(totalDuration(parsed)),
                overUnder: {
                    value: formatDuration(ou.seconds),
                    status: ou.status, color: ou.color
                },
                backTimes: backTimes(parsed, hardOut),
            });
        } catch (err) {
            if (err instanceof InvalidDurationError) {
                return res.status(400).json({ error: err.message, field: "duration", value: err.input })
            }
            return res.status(400).json({ error: (err as Error).message })
        }
    });

    return app;
}

