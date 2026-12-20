import { getCurrent } from "./services/airService.js";
import { Store , initialState } from "./store.js";
import { render } from "./ui/cityList.js";
const store = new Store(initialState);
const stop = store.subscribe((state) => console.log("changed:", state.status));
export const temporaryData = {
  "results": [
    {
      "id": 1172451,
      "name": "Lahore",
      "latitude": 31.558,
      "longitude": 74.35071,
      "elevation": 216,
      "feature_code": "PPLA",
      "country_code": "PK",
      "admin1_id": 1167710,
      "admin2_id": 1172449,
      "timezone": "Asia/Karachi",
      "population": 13004135,
      "country_id": 1168579,
      "country": "Pakistan",
      "admin1": "Punjab",
      "admin2": "Lahore District"
    },
        ],
}
export const cities = temporaryData.results.map((r)=> ({
    id: r.id,
    name: r.name,
    lat: r.latitude,
    lon: r.longitude
}))

async function loadReadings() {
    store.setState({ status: "loading"});
    
    try{
        const readings = await getCurrent(cities);

        const readingsById = {};
        
        for (let i = 0; i < cities.length; i++) {
            readingsById[cities[i].id] = readings[i];
        }
        store.setState({ cities, readings: readingsById, status: "success", error: null })
    }catch(error){
        store.setState({ status: "error", error: error.message});
    };
};

store.subscribe((state) => render(state, loadReadings));
loadReadings();
