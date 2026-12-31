import { WEATHER_URL } from '../constants.js';
import { fetchJSON } from './http.js'

export async function getWeather(cities) {
    if(!Array.isArray(cities) || cities.length === 0){
        return {};
    }

    const latList = [];
    const lonList = [];

    cities.forEach((city)=>{
        latList.push(city.lat ?? city.latitude);
        lonList.push(city.lon ?? city.longitude);
    });

    const params = new URLSearchParams({
        latitude : latList.join(','),
        longitude : lonList.join(','),
        current: 'temperature_2m,wind_speed_10m,weather_code',  
    });

    const response = await fetchJSON(`${WEATHER_URL}?${params}`);

    let weather = [];


    if(!Array.isArray(response)){
        weather = [response];
    }else{
        weather = response;
    };

    const weatherById = {};

    for (let i = 0; i < cities.length; i++) {
        const current = weather[i]?.current;

        weatherById[cities[i].id] = {
            temp: current?.temperature_2m ?? null,
            windSpeed: current?.wind_speed_10m ?? null,
            weatherCode: current?.weather_code ?? null,
            time: current?.time ?? null,
        };
    };
    return weatherById;
}