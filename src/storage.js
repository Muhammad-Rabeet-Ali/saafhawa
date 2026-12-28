const STORAGE_KEY = 'saafhawa:v1';

export function loadCities() {
    try{    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
    }catch{
        return [];
    }
}

export function saveCities(cities) {
    try{
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cities) );
    }catch(error){
        console.error("Can't set cities in localStorage.Try Again", error)
    }
}