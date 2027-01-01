import { AIR_QUALITY_URL } from "../constants";
import { fetchJSON } from "./http";
import { toArray } from "../utils/normalize";

export async function getCurrent(cities) {
    const latitudes = cities.map((city)=>{
        return city.lat;
    });

    const longitudes = cities.map((city)=>{
        return city.lon;
    });

    const latString = latitudes.join(",");
    const lonString = longitudes.join(",");

    const params = new URLSearchParams({
        latitude: latString,
        longitude: lonString,
        current:"us_aqi,pm2_5",
        timezone: "auto",
        hourly: "us_aqi",
        forecast_days: "2",
    });

    const rawData = await fetchJSON(`${AIR_QUALITY_URL}?${params}`);
    const data = toArray(rawData);

    return data.map((item)=>({
        aqi:item.current.us_aqi,
        pm25:item.current.pm2_5,
        time:item.current.time,
        hourly:item.hourly,
    }))
}