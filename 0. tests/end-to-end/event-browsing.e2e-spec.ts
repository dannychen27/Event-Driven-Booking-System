import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../../4. backend/src/app.module";
import {
    E2E_CALENDAR_RANGE,
    E2E_EVENT_DATE,
    E2E_FULL_EVENT_FIXTURE,
    E2E_TEST_EVENT_FIXTURE,
} from "./fixtures/events/eventFixtures";
import {
    expectExactKeys,
    PUBLIC_EVENT_AVAILABILITY_RESPONSE_KEYS,
    PUBLIC_EVENT_DETAIL_RESPONSE_KEYS,
    PUBLIC_EVENT_RESPONSE_KEYS,
} from "./helpers/responseShapeAssertions";

describe("Event browsing (E2E)", () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule =
            await Test.createTestingModule({
                imports: [AppModule],
            }).compile();

        app = moduleFixture.createNestApplication();
        app.useLogger(false);

        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it("should return all seeded events", async () => {
        const response = await request(app.getHttpServer())
            .get("/events")
            .expect(200);

        expect(response.body).toHaveLength(3);

        for (const event of response.body) {
            expectExactKeys(event, PUBLIC_EVENT_RESPONSE_KEYS);
        }
        expect(response.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: E2E_TEST_EVENT_FIXTURE.id,
                    name: E2E_TEST_EVENT_FIXTURE.name,
                    venue_id: E2E_TEST_EVENT_FIXTURE.venue_id,
                }),
            ]),
        );
    });

    it("should return the requested event", async () => {
        const response = await request(app.getHttpServer())
            .get(`/events/${E2E_TEST_EVENT_FIXTURE.id}`)
            .expect(200);

        expectExactKeys(response.body, PUBLIC_EVENT_DETAIL_RESPONSE_KEYS);

        expect(response.body).toMatchObject({
            id: E2E_TEST_EVENT_FIXTURE.id,
            name: E2E_TEST_EVENT_FIXTURE.name,
            venue_id: E2E_TEST_EVENT_FIXTURE.venue_id,
            capacity: E2E_TEST_EVENT_FIXTURE.capacity,
        });

        expect(response.body.start_time).toEqual(expect.any(String));
        expect(response.body.end_time).toEqual(expect.any(String));
    });

    it("should return event availability", async () => {
        const response = await request(app.getHttpServer())
            .get(`/events/${E2E_FULL_EVENT_FIXTURE.id}/availability`)
            .expect(200);

        expectExactKeys(response.body, PUBLIC_EVENT_AVAILABILITY_RESPONSE_KEYS);

        expect(response.body).toMatchObject({
            capacity: E2E_FULL_EVENT_FIXTURE.capacity,
            booked: 1,
            available: 0,
        });
    });

    it("should return 404 for a nonexistent event", async () => {
        await request(app.getHttpServer())
            .get("/events/999")
            .expect(404);
    });

    it("should generate and return a request ID", async () => {
        const response = await request(app.getHttpServer())
            .get("/events")
            .expect(200);

        expect(response.headers["x-request-id"]).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
    });

    it("should preserve a valid incoming request ID", async () => {
        const requestId = "e2e-request-123";

        const response = await request(app.getHttpServer())
            .get("/events")
            .set("X-Request-ID", requestId)
            .expect(200);

        expect(response.headers["x-request-id"]).toBe(requestId);
    });

    it("should support calendar-only natural-language searches", async () => {
        const response = await request(app.getHttpServer())
            .post("/events/natural-language-search")
            .send({
                filters: {
                    date: {
                        state: "selected",
                        value: {
                            startDate: E2E_EVENT_DATE,
                            endDate: E2E_EVENT_DATE,
                        },
                    },
                },
            })
            .expect(201);

        expect(response.body.status).toBe("success");

        expect(response.body.events.map((event: { id: number }) => event.id))
            .toEqual([1, 2, 3]);

        expect(response.body.events).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: 1,
                    name: "E2E Test Event",
                    venue_name: "E2E Test Venue",
                    venue_address: "1 Test Street",
                }),
                expect.objectContaining({
                    id: 2,
                    name: "E2E Conflicting Event",
                }),
                expect.objectContaining({
                    id: 3,
                    name: "E2E Full Event",
                }),
            ]),
        );

        expect(response.body.appliedFilters).toMatchObject({
            startAfter: E2E_CALENDAR_RANGE.startAfter,
            startBefore: E2E_CALENDAR_RANGE.startBefore,
        });
    });
});

