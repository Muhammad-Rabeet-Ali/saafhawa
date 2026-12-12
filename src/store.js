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
    constructor(initialState) {}
    getState() {}
    setState(partialState) {}
    subscribe(listener) {}
}

