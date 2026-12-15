export const initialState = {
    cities: [],
    readings: {},
    weather: {},
    selectedCityId: null,
    sortOrder: 'worst-first',
    status: 'idle',
    error: null,
    isOnline: true,
    
};
export class Store {
    #state;
    #listeners;

    constructor(initialState) {
        this.#state = {...initialState};
        this.#listeners = [];
    }
    getState() {
        return this.#state;
    }
    setState(partialState) {
        const newState = { ...this.#state, ...partialState};
        this.#state = newState;
        this.#listeners.forEach((listener)=>{
            listener(newState);
        })
    }
    subscribe(listener) {
        this.#listeners.push(listener);

        return (() =>{
           this.#listeners = this.#listeners.filter((item)=>{
            return item !== listener; 
        }) 
        })
    }
}

