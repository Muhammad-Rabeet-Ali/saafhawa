import { getWeatherLabel } from "../utils/weather.js";
import { getAqiCategory } from "../utils/aqi.js";
import { formatDateTime } from "../utils/format.js";

let currentOnRemove = null;
let currentOnToggleSort = null;
let currentSortOrder = null;

export function render(state, onRetry, onRemove, onToggleSort, onDismissNotice) {
  const appContainer = document.getElementById("app");
  const container = document.getElementById("cards-container");
  const elseContainer = document.getElementById("else-container");

  if (!container) return;
  container.textContent = "";

  const activeOrder = state.sortOrder || "worst-first";
  currentOnRemove = onRemove;
  currentOnToggleSort = onToggleSort;
  currentSortOrder = activeOrder;

  if(state.cities.length > 0){
  const bannerWrapper = document.createElement("div");
  bannerWrapper.className = "w-full h-20 bg-gray-400 text-white rounded-2xl font-bold p-4";
  const bannerHeading = document.createElement('h1');
  bannerHeading.textContent = "Notes:-"
  bannerWrapper.prepend(bannerHeading)
  container.prepend(bannerWrapper);
  }
  if (typeof state.notice === "string" && state.notice.trim().length > 0) {
    const banner = document.createElement("div");
    banner.className = "w-full h-12 bg-gray-500 text-white rounded-2xl font-bold p-3 flex items-center justify-between";

    const messageEl = document.createElement("span");
    messageEl.textContent = state.notice;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.className = "px-2 text-xl cursor-pointer";
    closeBtn.addEventListener("click", () => {
      if (typeof onDismissNotice === "function") {
        onDismissNotice();
      }
    });

    banner.append(messageEl, closeBtn);
    bannerWrapper.prepend(banner);
  }

  const delegateRoot = appContainer || container;
  if (delegateRoot.dataset.delegated !== "true") {
    delegateRoot.addEventListener("click", (e) => {
      const sortBtn = e.target.closest("[data-sort]");
      if (sortBtn) {
        const clickedSort = sortBtn.dataset.sort;
        if (clickedSort === currentSortOrder) return;
        if (typeof currentOnToggleSort === "function") {
          currentOnToggleSort();
        }
        return;
      }

      const btn = e.target.closest('[data-action="remove"]');
      if (btn) {
        const card = btn.closest("[data-id]");
        const id = card?.dataset.id;
        const parsedId = Number(id);
        if (id && typeof currentOnRemove === "function") {
          const targetId = Number.isFinite(parsedId) ? parsedId : id;
          currentOnRemove(targetId);
        }
        return;
      }

      const card = e.target.closest("[data-id]");
      if (card?.dataset.id) {
        window.location.hash = `#/city/${card.dataset.id}`;
      }
    });
    delegateRoot.dataset.delegated = "true";
  }

  if (elseContainer) {
    elseContainer.querySelector("[data-back-link]")?.remove();
    elseContainer.querySelector("[data-sort-wrapper]")?.remove();

    if (Array.isArray(state.cities) && state.cities.length > 1) {
      const pillWrapper = document.createElement("div");
      pillWrapper.dataset.sortWrapper = "true";
      pillWrapper.className = "rounded-full inline-flex p-1 bg-gray-800";

      const worstBtn = document.createElement("button");
      worstBtn.type = "button";
      worstBtn.textContent = "Worst first";
      worstBtn.className =
        activeOrder === "worst-first"
          ? "px-4 py-1.5 rounded-full bg-white text-gray-900 font-bold"
          : "px-4 py-1.5 rounded-full text-gray-300";
      worstBtn.dataset.sort = "worst-first";

      const bestBtn = document.createElement("button");
      bestBtn.type = "button";
      bestBtn.textContent = "Best first";
      bestBtn.className =
        activeOrder === "best-first"
          ? "px-4 py-1.5 rounded-full bg-white text-gray-900 font-bold"
          : "px-4 py-1.5 rounded-full text-gray-300";
      bestBtn.dataset.sort = "best-first";

      pillWrapper.append(worstBtn, bestBtn);
      elseContainer.append(pillWrapper);
    }
  }

  if (state.status === "success") {
    const cities = Array.isArray(state.cities) ? state.cities : [];

    const sortedCities = [...cities].sort((a, b) => {
      const aqiA = state.readings?.[a.id]?.aqi;
      const aqiB = state.readings?.[b.id]?.aqi;

      const hasA = typeof aqiA === "number" && Number.isFinite(aqiA);
      const hasB = typeof aqiB === "number" && Number.isFinite(aqiB);

      if (!hasA && !hasB) return 0;
      if (!hasA) return 1;
      if (!hasB) return -1;

      return activeOrder === "worst-first" ? aqiB - aqiA : aqiA - aqiB;
    });

    sortedCities.forEach((city) => {
      const weather = state.weather?.[city.id];
      const readings = state.readings?.[city.id];

      const hasValidTemp = typeof weather?.temp === "number" && Number.isFinite(weather?.temp);
      const hasValidWind = typeof weather?.windSpeed === "number" && Number.isFinite(weather?.windSpeed);
      const hasValidAqi = typeof readings?.aqi === "number" && Number.isFinite(readings?.aqi);
      const hasValidPm25 = typeof readings?.pm25 === "number" && Number.isFinite(readings?.pm25);
      const weatherLabel = getWeatherLabel(weather?.weatherCode);

      const category = hasValidAqi ? getAqiCategory(readings?.aqi) : null;

      const card = document.createElement("div");
      card.className = "bg-gray-500 h-94 w-70 rounded-2xl p-4 cursor-pointer";
      card.dataset.id = String(city.id);

      const CityElName = document.createElement("h1");
      CityElName.textContent = city.name ?? "Unknown name";

      const locationEl = document.createElement("p");
      locationEl.textContent = [city.region, city.country]
        .filter(Boolean)
        .join(", ");

      const aqiEl = document.createElement("div");
      aqiEl.textContent = hasValidAqi ? `AQI:${readings?.aqi}` : "AQI: N/A";

      const pm25El = document.createElement("div");
      pm25El.textContent = hasValidPm25
        ? `Pm2.5:${readings?.pm25}`
        : "Pm2.5: N/A";

      const time = document.createElement("div");
      time.textContent = readings?.time
        ? `Updated at: ${formatDateTime(readings?.time)}`
        : "Updated at: N/A";

      const meaningEl = document.createElement("p");
      meaningEl.textContent =
        category?.meaning ?? "Air quality reading unavailable.";

      const categoryEl = document.createElement("div");
      categoryEl.className = "flex gap-2 items-center";

      const categoryLabel = document.createElement("span");
      categoryLabel.textContent = category?.label ?? "Unavailable";

      const categoryBox = document.createElement("span");
      categoryBox.className = "inline-block h-3 w-3 rounded-xs shrink-0";
      categoryBox.style.backgroundColor = category?.color ?? "#000000";

      categoryEl.append(categoryLabel, categoryBox);

      const tempEl = document.createElement("div");
      tempEl.textContent = hasValidTemp ? `Temperature: ${weather?.temp}°C` : "Temperature: N/A";

      const windEl = document.createElement("div");
      windEl.textContent = hasValidWind ? `Wind speed: ${weather?.windSpeed} km/h` : "Wind speed: N/A";

      const weatherLabelEl = document.createElement("div");
      weatherLabelEl.textContent = `Weather: ${weatherLabel}`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "p-4 bg-red-400 rounded-2xl cursor-pointer";
      removeBtn.textContent = "Remove";
      removeBtn.dataset.action = "remove";

      card.append(
        CityElName,
        locationEl,
        aqiEl,
        categoryEl,
        meaningEl,
        pm25El,
        time,
        weatherLabelEl,
        tempEl,
        windEl,
        removeBtn,
      );
      container.appendChild(card);
    });
  }

  if (state.status === "loading") {
    if (Array.isArray(state.cities) && state.cities.length > 0) {
      const count = state.cities.length;
      for (let i = 0; i < count; i++) {
        const skeleton = document.createElement("div");
        skeleton.className =
          "bg-gray-400 animate-pulse h-94 w-70 rounded-2xl p-4 text-xl font-bold";
        skeleton.textContent = "Loading data...";
        container.appendChild(skeleton);
      }
    }
  }

  if (state.status === "error") {
    const errorBox = document.createElement("div");
    errorBox.className = "bg-red-400 rounded-2xl h-94 w-70 p-4";

    const errorMsg = document.createElement("p");
    errorMsg.textContent = state.error || "Failed to load data.";

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "p-4 bg-red-600 rounded-2xl cursor-pointer";
    retryBtn.textContent = "Retry Again.";
    retryBtn.addEventListener("click", () => {
      if (typeof onRetry === "function") onRetry();
    });
    errorBox.append(errorMsg, retryBtn);
    container.appendChild(errorBox);
  }
}
