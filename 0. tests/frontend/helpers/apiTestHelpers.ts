import { vi } from "vitest";

export function mockJsonResponse(
    data: unknown,
    {
        ok = true,
        rejectJson = false,
        status = 200,
    }: { ok?: boolean; rejectJson?: boolean; status?: number } = {},
) {
    return {
        ok,
        status,
        json: rejectJson
            ? vi.fn().mockRejectedValue(new Error("Invalid JSON"))
            : vi.fn().mockResolvedValue(data),
    };
}

export function mockFetchResponse(
    data: unknown,
    {
        ok = true,
        rejectJson = false,
        status = 200,
    }: { ok?: boolean; rejectJson?: boolean; status?: number } = {},
) {
    const fetchMock = vi.fn().mockResolvedValue(
        mockJsonResponse(data, { ok, rejectJson, status }),
    );

    vi.stubGlobal("fetch", fetchMock);

    return fetchMock;
}
