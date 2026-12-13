import type { LogOutputSpy } from "./structuredLogger.types";


export const getLoggedOutput = (stdoutSpy: LogOutputSpy): string => {
    const firstCall = stdoutSpy.mock.calls[0];

    if (!firstCall) {
        throw new Error("Expected logger to write at least one log entry");
    }

    const output = firstCall[0];

    if (typeof output !== "string") {
        throw new Error("Expected logger output to be a string");
    }

    return output;
};


type LogEntry = {
    timestamp: string;
    level: string;
    message: unknown;
};

const isLogEntry = (value: unknown): value is LogEntry => {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        "timestamp" in value &&
        typeof value.timestamp === "string" &&
        "level" in value &&
        typeof value.level === "string" &&
        "message" in value
    );
};

const parseLoggedEntry = (output: string): LogEntry => {
    const parsed: unknown = JSON.parse(output.trim());

    if (!isLogEntry(parsed)) {
        throw new Error("Expected logger output to contain a valid log entry");
    }

    return parsed;
};

export const getLoggedEntry = (stdoutSpy: LogOutputSpy): LogEntry => {
    return parseLoggedEntry(getLoggedOutput(stdoutSpy));
};

export const getLoggedEntries = (stdoutSpy: LogOutputSpy): LogEntry[] => {
    return stdoutSpy.mock.calls.map((call) => {
        const output = call[0];

        if (typeof output !== "string") {
            throw new Error("Expected logger output to be a string");
        }

        return parseLoggedEntry(output);
    });
};
