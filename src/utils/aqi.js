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

export function getNext24Hours(hourly, currentTime) {
    if(!Array.isArray(hourly?.time) || !Array.isArray(hourly?.us_aqi)){
        return [];
    }
    const currentHourPrefix = typeof currentTime === 'string' ? currentTime.slice(0, 13) : "";

    const findIndex = hourly.time.findIndex((t)=> t.startsWith(currentHourPrefix));

    const startIndex = findIndex >= 0 ? findIndex : 0;

    const next24HoursTime = hourly.time.slice(startIndex, startIndex + 24);
    const next24HoursAqi = hourly.us_aqi.slice(startIndex, startIndex + 24);

    return next24HoursTime.map((time, index)=>({
     time,
     aqi:next24HoursAqi[index] ?? null,   
    }))
}

export function bestTimeToGoOut(hourly, fromIndex, hoursAhead = 12) {}