export function toArray(apiResponse) {
    if (apiResponse == null) {
        return [];
    }else if(Array.isArray(apiResponse)){
        return apiResponse;
    }else{
        return [apiResponse]
    }
}
