import { getAqiCategory } from "../utils/aqi.js";
import { getWeatherLabel } from "../utils/weather.js";
import { getNext24Hours } from "../utils/aqi.js";
import { createHourlyChart } from "./chart.js";
import { bestTimeToGoOut } from "../utils/aqi.js";
import { formatHour } from "../utils/format.js";
import { formatDateTime } from "../utils/format.js";

export function renderCityDetails(state, { onBack, onRetry } = {}) {
  const container = document.getElementById("cards-container");
  const elseContainer = document.getElementById("else-container");
  if (!container) return;
  container.textContent = "";

  const detailsContainer = document.createElement("div");

  elseContainer?.querySelector("[data-back-link]")?.remove();

  const backEl = document.createElement("a");
  backEl.href = "#/";
  backEl.dataset.backLink = "true";
  backEl.textContent = "← Back to cities";
  backEl.className = "inline-block px-4 py-2 border-2 rounded-2xl font-bold";
  backEl.addEventListener("click", () => {
    if (typeof onBack === "function") {
      onBack();
    }
  });

  if (elseContainer) {
    elseContainer.appendChild(backEl);
  } else {
    container.prepend(backEl);
  }

  if (state.status === "loading") {
    const skeleton = document.createElement("div");
    skeleton.className = "bg-gray-500 animate-pulse rounded-2xl p-6 w-120 h-64";
    skeleton.textContent = "Loading city details...";
    detailsContainer.appendChild(skeleton);
    container.appendChild(detailsContainer);
    return;
  }

  if (state.status === "error") {
    const errorBox = document.createElement("div");
    errorBox.className = "bg-red-400 rounded-2xl p-6 w-full";

    const errorMsg = document.createElement("p");
    errorMsg.textContent = state.error || "Failed to load city details.";

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "mt-3 px-4 py-2 bg-red-600 rounded-xl";
    retryBtn.textContent = "Retry";
    retryBtn.addEventListener("click", () => {
      if (typeof onRetry === "function") {
        onRetry();
      }
    });

    errorBox.append(errorMsg, retryBtn);
    detailsContainer.appendChild(errorBox);
    container.appendChild(detailsContainer);
    return;
  }

  const cities = Array.isArray(state.cities) ? state.cities : [];
  const city = cities.find((c) => c.id === state.selectedCityId);

  if (!city) {
    const notFoundEl = document.createElement("div");
    notFoundEl.className = "bg-gray-500 rounded-2xl p-6";
    notFoundEl.textContent = "City not found";
    detailsContainer.appendChild(notFoundEl);
    container.appendChild(detailsContainer);
    return;
  }

  const header = document.createElement("div");
  const cityNameEL = document.createElement("p");
  const CityRegionEl = document.createElement("p");
  const cityCountryEl = document.createElement("p");

  cityNameEL.textContent = `City name: ${city.name ?? "Unknown"}`;
  CityRegionEl.textContent = `City region: ${city.region || "N/A"}`;
  cityCountryEl.textContent = `City country: ${city.country || "N/A"}`;

  header.append(cityNameEL, CityRegionEl, cityCountryEl);

  const readings = state.readings?.[city.id];
  const hasValidAqi =
    typeof readings?.aqi === "number" && Number.isFinite(readings?.aqi);
  const hasValidPm25 =
    typeof readings?.pm25 === "number" && Number.isFinite(readings?.pm25);
  const category = hasValidAqi ? getAqiCategory(readings.aqi) : null;

  const aqiSection = document.createElement("div");
  const aqiEl = document.createElement("div");
  const pm25El = document.createElement("div");
  const time = document.createElement("div");
  const categoryEl = document.createElement("div");
  const categoryBox = document.createElement("div");
  const meaningEl = document.createElement("div");

  aqiEl.textContent = hasValidAqi ? `AQI: ${readings.aqi}` : "AQI: N/A";
  pm25El.textContent = hasValidPm25 ? `PM2.5: ${readings.pm25}` : "PM2.5: N/A";
  time.textContent = readings?.time
    ? `Updated at: ${formatDateTime(readings.time)}`
    : "Updated at: N/A";
  meaningEl.textContent = `Note: ${category?.meaning ?? "Air quality reading unavailable."}`;
  categoryEl.textContent = `Label: ${category?.label ?? "Unavailable"}`;
  categoryBox.className = "inline-block h-3 w-3 rounded-xs shrink-0";
  categoryBox.style.backgroundColor = category?.color ?? "#000000";

  aqiSection.append(aqiEl, categoryEl, categoryBox, meaningEl, pm25El, time);

  const weather = state.weather?.[city.id];
  const hasValidTemp =
    typeof weather?.temp === "number" && Number.isFinite(weather?.temp);
  const hasValidWind =
    typeof weather?.windSpeed === "number" &&
    Number.isFinite(weather?.windSpeed);

  const weatherSection = document.createElement("div");
  if (!weather || (!hasValidTemp && !hasValidWind)) {
    const weatherNotFoundEl = document.createElement("div");
    weatherNotFoundEl.textContent = "Weather unavailable";
    weatherSection.appendChild(weatherNotFoundEl);
  } else {
    const weatherLabel = getWeatherLabel(weather.weatherCode);
    const weatherLabelEl = document.createElement("p");
    const tempEl = document.createElement("div");
    const windEl = document.createElement("div");

    weatherLabelEl.textContent = `Weather: ${weatherLabel}`;
    tempEl.textContent = hasValidTemp
      ? `Temperature: ${weather.temp}°C`
      : "Temperature: N/A";
    windEl.textContent = hasValidWind
      ? `Wind Speed: ${weather.windSpeed} km/h`
      : "Wind Speed: N/A";

    weatherSection.append(weatherLabelEl, tempEl, windEl);
  }

  const next24Hours = getNext24Hours(readings?.hourly, readings?.time);
  const chartSection = createHourlyChart(next24Hours);

  let fromIndex = 0;
  if (
    Array.isArray(readings?.hourly?.time) &&
    typeof readings?.time === "string"
  ) {
    const found = readings.hourly.time.findIndex((t) => {
      return t.startsWith(readings.time.slice(0, 13));
    });
    fromIndex = found >= 0 ? found : 0;
  }

  const bestWindow = bestTimeToGoOut(readings?.hourly, fromIndex, 12);
  const bestTimeSection = document.createElement("div");
  const bestHeading = document.createElement("h1");
  bestHeading.textContent = "Best Time to go out";
  bestHeading.className = "text-2xl font-bold text-center";
  const bestTextEl = document.createElement("p");
  let bestText;
  if (!bestWindow) {
    bestText = "Unavailable";
  } else if (bestWindow.isHazardous === true) {
    bestText = "Air is hazardous all day, avoid going outside";
  } else {
    bestText = `${formatHour(bestWindow.startTime)} to ${formatHour(bestWindow.endTime)}`;
  }
  bestTextEl.textContent = bestText;
  bestTimeSection.append(bestHeading, bestTextEl);

  detailsContainer.append(
    header,
    aqiSection,
    bestTimeSection,
    chartSection,
    weatherSection,
  );
  detailsContainer.className = "bg-gray-500 p-4 rounded-2xl";
  container.appendChild(detailsContainer);
}
