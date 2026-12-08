export function getCurrentMonth() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        year: "numeric",
        month: "2-digit",
    }).formatToParts(new Date());

    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;

    if (!year || !month) {
        throw new Error("Unable to determine the current calendar month.");
    }

    return `${year}-${month}`;
}

export function shiftMonth(month: string, amount: number) {
    const [year, monthNumber] = month.split("-").map(Number);
    const shifted = new Date(Date.UTC(year, monthNumber - 1 + amount, 1));

    return [
        shifted.getUTCFullYear(),
        String(shifted.getUTCMonth() + 1).padStart(2, "0"),
    ].join("-");
}

export function getMonthForDate(date: string | undefined, fallback: string) {
    return date && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? date.slice(0, 7)
        : fallback;
}
