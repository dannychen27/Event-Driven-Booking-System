import { createContext, useContext } from "react";

export type TimeFormat = "12h" | "24h";

interface TimeFormatContextValue {
    timeFormat: TimeFormat;
    setTimeFormat: (format: TimeFormat) => void;
}

export const TimeFormatContext = createContext<TimeFormatContextValue>({
    timeFormat: "12h",
    setTimeFormat: () => {},
});

export function useTimeFormat() {
    return useContext(TimeFormatContext);
}
