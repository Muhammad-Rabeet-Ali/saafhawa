import { AQI_BANDS } from "./constants.js";
import { ApiError } from "./services/errors.js";

console.log(AQI_BANDS[0].label);
const error = new ApiError('Not found', 404, "https://example.com")
console.log(error.message,error.status,error.url);
console.log(error instanceof Error, error instanceof ApiError); 