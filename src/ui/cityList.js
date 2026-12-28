import { getAqiCategory } from "../utils/aqi.js";
let currentOnRemove = null;
let currentOnToggleSort = null;
let currentSortOrder = null;
export function render(state, onRetry, onRemove, onToggleSort) {
  const container = document.getElementById("app");
  if (!container) return;
  container.textContent = "";
  const activeOrder = state.sortOrder || "worst-first";
  currentOnRemove = onRemove;
  currentOnToggleSort = onToggleSort;
  currentSortOrder = activeOrder;
  if (typeof state.notice === "string" && state.notice.trim().length > 0) {
    const banner = document.createElement("div");
    banner.textContent = state.notice;
    banner.className = "w-full h-12 bg-black text-white";
    container.prepend(banner);
  }

  if (container.dataset.delegated !== "true") {
    container.addEventListener("click", (e) => {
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
      if (!btn) return;

      const card = btn.closest("[data-id]");
      const id = card?.dataset.id;
      const parsedId = Number(id);
      Number.isFinite(parsedId);
      if (id && typeof currentOnRemove === "function") {
        const targetId = Number.isFinite(parsedId) ? parsedId : id;
        currentOnRemove(targetId);
      }
    });
    container.dataset.delegated = "true";
  }
  const pillWrapper = document.createElement("div");
  pillWrapper.className = "rounded-full inline-flex p-1 bg-gray-800 mb-4";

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
  container.append(pillWrapper);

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
      const readings = state.readings?.[city.id];
      const hasValidAqi =
        typeof readings?.aqi === "number" && Number.isFinite(readings?.aqi);
      const hasValidPm25 =
        typeof readings?.pm25 === "number" && Number.isFinite(readings?.pm25);
      const category = hasValidAqi ? getAqiCategory(readings?.aqi) : null;

      const card = document.createElement("div");
      card.className = "bg-gray-500 h-74 w-50 rounded-2xl p-4";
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
        ? `Updated at: ${readings?.time}`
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

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "p-4 bg-red-400 rounded-2xl";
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
        removeBtn,
      );
      container.appendChild(card);
    });
  }
  if (state.status === "loading") {
    const skeleton = document.createElement("div");
    skeleton.className =
      "bg-gray-400 animate-pulse h-74 w-50 rounded-2xl p-4 text-xl font-bold";
    skeleton.textContent = "Loading data...";
    container.appendChild(skeleton);
  }

  if (state.status === "error") {
    const errorBox = document.createElement("div");
    errorBox.className = "bg-red-400 rounded-2xl h-74 w-50 p-4";

    const errorMsg = document.createElement("p");
    errorMsg.textContent = state.error || "Failed to load data.";

    const retryBtn = document.createElement("button");
    retryBtn.className = "p-4 bg-red-600 rounded-2xl";
    retryBtn.textContent = "Retry Again.";
    retryBtn.addEventListener("click", () => {
      if (typeof onRetry === "function") onRetry();
    });
    errorBox.append(errorMsg, retryBtn);
    container.appendChild(errorBox);
  }
}
