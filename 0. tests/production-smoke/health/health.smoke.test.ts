import { getJson } from "../helpers/http";

interface HealthResponse {
  status: string;
}

const smokeTestDescribe =
  process.env.RUN_PRODUCTION_SMOKE === "true" ? describe : describe.skip;

jest.setTimeout(30_000);

smokeTestDescribe("Production smoke tests: health", () => {
  it("reports that the API is healthy", async () => {
    const response = await getJson<HealthResponse>("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});
