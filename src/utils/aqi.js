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

export function bestTimeToGoOut(hourly, fromIndex, hoursAhead = 12) {
    if(!Array.isArray(hourly?.time) || !Array.isArray(hourly?.us_aqi)){
        return null;
    }
    const safeFromIndex = Number.isInteger(fromIndex) && fromIndex >= 0 ? fromIndex : 0;

    let bestStart = -1;
    let lowestAvg = Infinity;
    const endIndex = Math.min(hourly.us_aqi.length, safeFromIndex + hoursAhead);

    for (let i = safeFromIndex; i < endIndex - 1; i++) {
        const aqi1 = hourly.us_aqi[i];
        const aqi2 = hourly.us_aqi[i + 1];
        if(Number.isFinite(aqi1) && Number.isFinite(aqi2)){
            const avg = (aqi1 + aqi2) / 2
            if(avg < lowestAvg){
                lowestAvg = avg;
                bestStart = i;
            }
        }
    }

    if(bestStart === -1){
        return null;
    }else{
        return ({
            startTime: hourly.time[bestStart],
            endTime: hourly.time[bestStart + 2] ?? hourly.time[bestStart + 1],
            avgAqi: Math.round(lowestAvg),
            isHazardous: lowestAvg > 300,
        })
    }
}