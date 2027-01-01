import { getCurrent } from "./services/airService.js";
import { Store, initialState } from "./store.js";
import { render } from "./ui/cityList.js";
import { createSearchPanel } from "./ui/searchPanel.js";
import { loadCities, saveCities } from "./storage.js";
import { getWeather } from "./services/weatherService.js";
import { initRouter } from "./router.js";
import { renderCityDetails } from "./ui/cityDetail.js";


const store = new Store({ ...initialState, cities: loadCities() });
const stop = store.subscribe((state) => console.log("changed:", state.status));

initRouter(({ cityId }) => { store.setState({ selectedCityId: cityId, notice: null }); });

async function loadReadings() {
  const currentState = store.getState();
  const targetCities = currentState.cities || [];

  if (targetCities.length === 0) {
    store.setState({
      cities: [],
      readings: {},
      weather: {},
      status: "success",
      error: null,
    });
    return;
  }
  store.setState({ status: "loading" });

const [readingsRes, weatherRes] = await Promise.allSettled([getCurrent(targetCities), getWeather(targetCities)]);

if(readingsRes.status === 'rejected' && weatherRes.status === 'rejected'){
  store.setState({status: 'error', notice: 'Data can not be loaded.', error: 'Data can not be loaded.'});
  return;
}

let nextReadings = {...currentState.readings};
if(readingsRes.status === 'fulfilled'){
  for (let i = 0; i < targetCities.length; i++) {
    nextReadings[targetCities[i].id] = readingsRes.value[i]
    
  }
}

let nextWeather = { ...currentState.weather};
if(weatherRes.status === 'fulfilled'){
  nextWeather = {...currentState.weather, ...weatherRes.value}
}

let notice = null;
if (readingsRes.status === "rejected") notice = "Air quality readings unavailable.";
if (weatherRes.status === "rejected") notice = "Weather unavailable.";


  store.setState({
    cities: targetCities,
    readings: nextReadings,
    weather: nextWeather,
    status: "success",
    error: null,
    notice,
  });
}
function onDismissNotice() {
  store.setState({ notice: null });
}
store.subscribe((state) => {
  const isDetailView = state.selectedCityId !== null;
  const searchWrapper = searchContainer?.querySelector("[data-search-wrapper]");
  if (searchWrapper) searchWrapper.hidden = isDetailView;

  if (isDetailView) {
    searchContainer?.querySelector("[data-sort-wrapper]")?.remove();
    renderCityDetails(state, {
      onBack: () => {
        window.location.hash = "#/";
      },
      onRetry: loadReadings,
    });
  } else {
    render(state, loadReadings, onRemove, onToggleSort, onDismissNotice);
  }
});



const container = document.getElementById("app");
const searchContainer = document.getElementById("else-container") || container;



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
  const [readingsRes, weatherRes] = await Promise.allSettled([getCurrent(nextCities), getWeather(nextCities)]);

if(readingsRes.status === 'rejected' && weatherRes.status === 'rejected'){
  store.setState({status: 'error', notice: 'Data can not be loaded.',error: 'Data can not be loaded.'});
  return;
}

let nextReadings = {...currentState.readings};
if(readingsRes.status === 'fulfilled'){
  for (let i = 0; i < nextCities.length; i++) {
    nextReadings[nextCities[i].id] = readingsRes.value[i]
    
  }
}

let nextWeather = { ...currentState.weather};
if(weatherRes.status === 'fulfilled'){
  nextWeather = {...currentState.weather, ...weatherRes.value}
}

let notice = null;
if (readingsRes.status === "rejected") notice = "Air quality readings unavailable.";
if (weatherRes.status === "rejected") notice = "Weather unavailable.";


  store.setState({
    cities: nextCities,
    readings: nextReadings,
    weather: nextWeather,
    status: "success",
    error: null,
    notice,
  });
}

createSearchPanel(searchContainer, { onSelect });

function onRemove(cityId) {
  const currentState = store.getState();
  const nextCities = currentState.cities.filter((city) => city.id !== cityId);

  const nextReadings = { ...currentState.readings };
  delete nextReadings[cityId];
  saveCities(nextCities);

  const nextWeather = { ...currentState.weather};
  delete nextWeather[cityId];

  if(currentState.selectedCityId === cityId){
    window.location.hash = "#/"
  }

  store.setState({
    cities: nextCities,
    readings: nextReadings,
    status: "success",
    error: null,
    notice: null,
    weather:nextWeather,
  });
}
function onToggleSort() {
  const currentOrder = store.getState().sortOrder || "worst-first";
  const nextOrder = currentOrder === "worst-first" ? "best-first" : "worst-first";
  store.setState({ sortOrder: nextOrder});
}
loadReadings();
