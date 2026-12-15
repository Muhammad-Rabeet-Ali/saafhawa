import { getCurrent } from "./services/airService.js";
import { Store , initialState } from "./store.js";
import { render } from "./ui/cityList.js";
const store = new Store(initialState);
const stop = store.subscribe((state) => console.log("changed:", state.status));


store.subscribe(render);
store.setState({ status: "loading" });