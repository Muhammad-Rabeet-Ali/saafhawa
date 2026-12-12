import { AQI_BANDS } from "./constants.js";
import { ApiError , NetworkError , TimeoutError } from "./services/errors.js";
import { fetchJSON } from "./services/http.js";
import { AIR_QUALITY_URL } from "./constants.js";

console.log(AQI_BANDS[0].label);

const error = new ApiError('Not found', 404, "https://example.com")
console.log(error.message,error.status,error.url);
console.log(error instanceof Error, error instanceof ApiError); 

const url = `${AIR_QUALITY_URL}?latitude=31.55&longitude=74.34&current=us_aqi,pm2_5`;
console.log(await fetchJSON(url));

