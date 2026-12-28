export function debounce(fn, waitMs) {
    let timerId = null;

    return function(...args){
        clearTimeout(timerId);

        timerId = setTimeout(()=>{
            fn.apply(this, args);
        }, waitMs)
    }
}