import { AQI_BANDS } from "../constants";

export function getAqiCategory(aqi) {
    if (typeof aqi !== "number" || !Number.isFinite(aqi) || aqi < 0) {
        return null;
    }

    const found = AQI_BANDS.find((band) => {
        return aqi <= band.limit;
    });
    return found ?? null;
}
export function bestTimeToGoOut(hourly, fromIndex, hoursAhead = 12) {}