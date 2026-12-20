import { getAqiCategory } from '../utils/aqi';
export function render(state , onRetry) {
    const container = document.getElementById("app");
    if (!container) return;
    container.textContent = "";
    if(state.status === "success"){
        const cities =Array.isArray(state.cities) ? state.cities : [];

        cities.forEach((city) => {
            const readings = state.readings?.[city.id];
            const hasValidAqi = typeof readings?.aqi === "number" && Number.isFinite(readings?.aqi);
            const hasValidPm25 = typeof readings?.pm25 === "number" && Number.isFinite(readings?.pm25);
            const category = hasValidAqi ? getAqiCategory(readings?.aqi) : null;

            const card = document.createElement('div');
            card.className = "bg-gray-500 h-74 w-50 rounded-2xl p-4"

            const CityElName = document.createElement('h1');
            CityElName.textContent = city.name ?? "Unknown name";
            

            const aqiEl = document.createElement("div");
            aqiEl.textContent = hasValidAqi ? `AQI:${readings?.aqi}`: 'AQI: N/A';

            const pm25El = document.createElement("div");
            pm25El.textContent = hasValidPm25 ? `Pm2.5:${readings?.pm25}`: 'Pm2.5: N/A';

            const time = document.createElement("div");
            time.textContent = readings?.time ? `Updated at: ${readings?.time}` : 'Updated at: N/A'

            const meaningEl = document.createElement("p");
            meaningEl.textContent = category?.meaning ?? "Air quality reading unavailable."

            const categoryEl = document.createElement('div');
            categoryEl.className = 'flex gap-2 items-center'

            const categoryLabel = document.createElement('span');
            categoryLabel.textContent = category?.label ?? "Unavailable";

            const categoryBox = document.createElement('span');
            categoryBox.className = "inline-block h-3 w-3 rounded-xs shrink-0";
            categoryBox.style.backgroundColor = category?.color ?? "#000000"

            categoryEl.append(categoryLabel , categoryBox);

            card.append(CityElName , aqiEl , categoryEl , meaningEl , pm25El , time)
            container.appendChild(card);
        });
    }
    if(state.status === "loading"){
        const skeleton = document.createElement('div');
        skeleton.className = "bg-gray-400 animate-pulse h-74 w-50 rounded-2xl p-4 text-xl font-bold"
        skeleton.textContent= "Loading data..."
        container.appendChild(skeleton);
    }
    
    if(state.status === "error"){
        const errorBox = document.createElement("div");
        errorBox.className = "bg-red-400 rounded-2xl h-74 w-50 p-4"

        const errorMsg = document.createElement("p");
        errorMsg.textContent = state.error || "Failed to load data."

        const retryBtn = document.createElement("button");
        retryBtn.className = "p-4 bg-red-600 rounded-2xl";
        retryBtn.textContent = "Retry Again.";
        retryBtn.addEventListener('click',()=>{
            if(typeof onRetry === "function") onRetry();
        })
        errorBox.append(errorMsg , retryBtn);
        container.appendChild(errorBox);
    }
}