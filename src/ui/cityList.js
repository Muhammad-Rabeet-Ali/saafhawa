export function render(state) {
    const container = document.getElementById("app");
    container.textContent = "";
    if(state.status === "loading"){
        const card = document.createElement("div");
        card.className = "bg-gray-700 rounded-2xl animate-pulse h-54 w-40";
        container.appendChild(card);
    }
}