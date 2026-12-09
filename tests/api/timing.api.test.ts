import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app";

const app = createApp();

describe("POST /timing", () => {
    it("returns total, over/under and back-times for a valid rundown", async () => {
        const res = await request(app)
            .post("/timing")
            .send({
                onAirStart: "18:00:00",
                hardOut: "18:30:00",
                items: [
                    { id: "intro", title: "Studio intro", duration: "01:00" },
                    { id: "pkg", title: "Package", duration: "25:00" },
                    { id: "vo", title: "VO", duration: "02:00", floated: true },
                    { id: "weather", title: "Weather", duration: "04:45" },
                ]
            });
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            total: "30:45",
            overUnder: { value: "00:45", status: "over", color: "red" },
            backTimes: [
                { id: "intro", backTime: "17:59:15" },
                { id: "pkg", backTime: "18:00:15" },
                { id: "vo", backTime: null },
                { id: "weather", backTime: "18:25:15" },
            ],
        });
    });

    it("rejects and invalid duration with an error that names the value", async () => {
        const res = await request(app)
            .post("/timing")
            .send({
                onAirStart: "18:00:00",
                hardOut: "18:30:00",
                items: [{ id: "a", title: "Weather", duration: "90" }],
            });
        expect(res.status).toBe(400);
        expect(res.body).toMatchObject({ field: "duration", value: "90" });
    });

    it("rejects a request without items", async () => {
        const res = await request(app).post("/timing").send({ onAirStart: "18:00:00", hardOut: "18:30:00" });
        expect(res.status).toBe(400);
    });
});