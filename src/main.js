import { getCurrent } from "./services/airService.js";
import { Store, initialState } from "./store.js";
import { render } from "./ui/cityList.js";
import { createSearchPanel } from "./ui/searchPanel.js";
import { loadCities, saveCities } from "./storage.js";
const store = new Store({ ...initialState, cities: loadCities() });
const stop = store.subscribe((state) => console.log("changed:", state.status));

async function loadReadings() {
  const currentState = store.getState();
  const targetCities = currentState.cities || [];

  if (targetCities.length === 0) {
    store.setState({
      cities: [],
      readings: {},
      status: "success",
      error: null,
    });
    return;
  }
  store.setState({ status: "loading" });

  try {
    const readings = await getCurrent(targetCities);

    const readingsById = {};

    for (let i = 0; i < targetCities.length; i++) {
      readingsById[targetCities[i].id] = readings[i];
    }
    store.setState({
      cities: targetCities,
      readings: readingsById,
      status: "success",
      error: null,
    });
  } catch (error) {
    store.setState({ status: "error", error: error.message });
  }
}

store.subscribe((state) => render(state, loadReadings, onRemove , onToggleSort));

const container = document.getElementById("app");
const searchContainer = document.getElementById("search-panel") || container;

async function onSelect(city) {
  const normalizedCity = {
    id: city.id,
    name: city.name,
    lon: city.longitude ?? city.lon,
    lat: city.latitude ?? city.lat,
    region: city.admin1 ?? city.region,
    country: city.country,
  };

  const currentState = store.getState();
  const exists = currentState.cities.some((citi) => {
    return citi.id === normalizedCity.id;
  });
  let nextCities = null;
  if (exists) {
    store.setState({ notice: "Already added" });
    return;
  }
  if (currentState.cities.length >= 8) {
    store.setState({ notice: "Maximum 8 cities allowed" });
    return;
  }
  nextCities = [...currentState.cities, normalizedCity];
  saveCities(nextCities);
  store.setState({
    cities: nextCities,
    status: "loading",
    error: null,
    notice: null,
  });
  try {
    const response = await getCurrent(nextCities);
    const readingsById = { ...currentState.readings };

    for (let i = 0; i < nextCities.length; i++) {
      readingsById[nextCities[i].id] = response[i];
    }
    store.setState({
      cities: nextCities,
      readings: readingsById,
      status: "success",
      error: null,
      notice: null,
    });
  } catch (error) {
    store.setState({ status: "error", error: error.message, notice: null });
  }
}

createSearchPanel(searchContainer, { onSelect });

function onRemove(cityId) {
  const currentState = store.getState();
  const nextCities = currentState.cities.filter((city) => city.id !== cityId);

  const nextReadings = { ...currentState.readings };
  delete nextReadings[cityId];
  saveCities(nextCities);

  store.setState({
    cities: nextCities,
    readings: nextReadings,
    status: "success",
    error: null,
    notice: null,
  });
}
function onToggleSort() {
  const currentOrder = store.getState().sortOrder || "worst-first";
  const nextOrder = currentOrder === "worst-first" ? "best-first" : "worst-first";
  store.setState({ sortOrder: nextOrder});
}
loadReadings();
