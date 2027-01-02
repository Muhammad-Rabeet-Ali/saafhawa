export function formatHour(isoString) {
    if (typeof isoString !== "string" || isoString.trim().length === 0) return "N/A";

    const normalized = isoString.length === 16 ? `${isoString}:00Z` : isoString;

    const date = new Date(normalized)

    if(Number.isNaN(date.getTime())){
        return "N/A";
    };

    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hour12: true,
        timeZone: "UTC",
    }).format(date);
};

export function formatDateTime(isoString){
        if (typeof isoString !== "string" || isoString.trim().length === 0) return "N/A";

    const normalized = isoString.length === 16 ? `${isoString}:00Z` : isoString;

    const date = new Date(normalized)

    if(Number.isNaN(date.getTime())){
        return "N/A";
    };

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
    }).format(date);
}