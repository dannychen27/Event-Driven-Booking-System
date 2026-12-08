import { useState, type ReactNode } from "react";
import { TimeFormatContext, type TimeFormat } from "./TimeFormat.ts";

export function TimeFormatProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [timeFormat, setTimeFormat] = useState<TimeFormat>("12h");

    return (
        <TimeFormatContext.Provider value={{ timeFormat, setTimeFormat }}>
            {children}
        </TimeFormatContext.Provider>
    );
}
