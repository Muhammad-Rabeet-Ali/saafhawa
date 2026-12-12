export const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
export const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
export const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export const TIMEOUT_MS = 8000;


export const AQI_BANDS = [
    {
        limit : "50",
        key : "good",
        label : "Good",
        color : "#00E400",
        meaning : "Clean air with little to no health risk."
    },
    {
        limit : "100",
        key : "moderate",
        label : "Moderate",
        color : "#FFFF00",
        meaning : "Acceptable air, though unusually sensitive people may notice minor issues."
    },
    {
        limit : "150",
        key : "sensitive",
        label : "Sensitive",
        color : "#FF7E00",
        meaning : " Sensitive groups may feel effects, while the general public is less likely to."
    },
    {
        limit : "200",
        key : "unhealthy",
        label : "Unhealthy",
        color : "#FF0000",
        meaning : "Everyone may start feeling health effects, and sensitive groups face stronger risks."
    },
    {
        limit : "300",
        key : "very-unhealthy",
        label : "Very Unhealthy",
        color : "#8F3F97",
        meaning : "Health alert with a higher risk of serious effects for everyone."
    },
    {
        limit : "infinity",
        key : "hazardous",
        label : "Hazardous",
        color : "#7E0023",
        meaning : "Emergency conditions where everyone is likely to be affected."
    }
]