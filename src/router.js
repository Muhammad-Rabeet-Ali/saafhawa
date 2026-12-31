export function parseHash(hash = window.location.hash) {
    const splitted = hash.split('/');

    if(splitted[1] === 'city' && splitted[2]){
        const idAsNumber = Number(splitted[2]);
        let cityId;
        if(Number.isFinite(idAsNumber)) {
            cityId = Number(splitted[2])
        }else{
            cityId = splitted[2]
        }
        return { route: "city", cityId } 
    }else{
        return { route: "home", cityId: null }
    }
}

export function initRouter(onRouteChange) {
    function handleChange(){
        const info = parseHash(window.location.hash);
        if(typeof onRouteChange === 'function') onRouteChange(info);
    }

    window.addEventListener('hashchange', handleChange);
    handleChange();

    return()=>{
         window.removeEventListener('hashchange', handleChange)
    }
}