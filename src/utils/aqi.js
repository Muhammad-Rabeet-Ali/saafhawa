import { AQI_BANDS } from "../constants";
export function getAqiCategory(aqi) {
    const found = AQI_BANDS.find((band)=>{
       return aqi <= band.limit 
    });
    return found;
}
export function bestTimeToGoOut(hourly, fromIndex, hoursAhead = 12) {}