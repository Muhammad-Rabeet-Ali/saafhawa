import { AQI_BANDS } from "./constants.js";
import { ApiError , NetworkError , TimeoutError } from "./services/errors.js";
import { fetchJSON } from "./services/http.js";
import { AIR_QUALITY_URL } from "./constants.js";
import { getCurrent } from "./services/airService.js";
import { Store , initialState } from "./store.js";
const store = new Store(initialState);
const stop = store.subscribe((state) => console.log("changed:", state.status));

console.log(AQI_BANDS[0].label);

const error = new ApiError('Not found', 404, "https://example.com")
console.log(error.message,error.status,error.url);
console.log(error instanceof Error, error instanceof ApiError); 

const url = `${AIR_QUALITY_URL}?latitude=31.55&longitude=74.34&current=us_aqi,pm2_5`;
console.log(await fetchJSON(url));

const cities = [
  { lat: 31.55, lon: 74.34 },   
  { lat: 24.86, lon: 67.01 },  
  { lat: 33.69, lon: 73.05 }, 
];
console.log(await getCurrent(cities));



store.setState({ status: "loading" });
stop();
store.setState({ status: "success" });