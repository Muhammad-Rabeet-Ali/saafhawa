export function getWeatherLabel(code){
    if(code === 0) return "Clear sky";
    else if(code === 1) return "Mainly clear";
    else if(code === 2) return "Partly cloudy";
    else if(code === 3) return "Overcast";
    else if(code === 45 || code === 48) return "Fog";
    else if(code === 51 || code === 53 || code === 55) return "Drizzle";
    else if(code === 56 || code === 57) return "Freezing drizzle";
    else if(code === 61 || code === 63 || code === 65) return "Rain";
    else if(code === 66 || code === 67) return "Freezing rain";
    else if(code === 71 || code === 73 || code === 75 || code === 77) return "Snow";
    else if(code === 80 || code === 81 || code === 82) return "Rain showers";
    else if(code === 85 || code === 86) return "Snow showers";
    else if(code === 95 || code === 96 || code === 99) return "Thunderstorm";
    else return "Unknown";
}