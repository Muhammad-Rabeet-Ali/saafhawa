import { searchCities } from "../services/geoService.js";
import { debounce } from "../utils/debounce.js";

export const createSearchPanel = function (container, { onSelect } = {}) {
  const inputEl = document.createElement("input");
  inputEl.type = "search";
  inputEl.id = "city-search";
  inputEl.placeholder = "Search city (e.g Sargodha, Lahore)";
  inputEl.setAttribute("aria-label", "Search City");
  inputEl.className = "w-full p-3 rounded-xl";

  const resultListEl = document.createElement("ul");
  resultListEl.id = "search-results";
  resultListEl.className = "w-full rounded-xl";

  container.append(inputEl, resultListEl);

  let activeController = null;
  let requestId = 0;

  inputEl.addEventListener("input", (e) => {
    const trimmed = e.target.value.trim();
    if (trimmed.length < 2) {
      activeController?.abort();
      resultListEl.textContent = "";
    } else {
      debouncedSearch(trimmed);
    }
  });

  const debouncedSearch = debounce(async (query) => {
    requestId++;
    const currentId = requestId;
    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;
    try {
      const cities = await searchCities(query, { signal: controller.signal });
      if (currentId !== requestId) return;

      resultListEl.textContent = "";

      if (cities.length > 0) {
        cities.slice(0, 5).forEach((city) => {
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";

          btn.textContent = [city.name, city.region, city.country]
            .filter(Boolean)
            .join(", ");

          li.append(btn);
          btn.addEventListener("click", () => {
            onSelect?.(city);
            inputEl.value = city.name;
            resultListEl.textContent = "";
          });
          resultListEl.append(li);
        });
      } else {
        const li = document.createElement("li");
        li.textContent = "No cities found";

        resultListEl.append(li);
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (err?.name !== "AbortError" && currentId === requestId) {
        resultListEl.textContent = "";
        const li = document.createElement("li");
        li.textContent = "Could not load cities. Try again.";

        resultListEl.append(li);
      }
    }
  }, 300);
};
