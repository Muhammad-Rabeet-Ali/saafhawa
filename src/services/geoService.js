import { GEOCODING_URL } from '../constants';
import { fetchJSON } from './http'

export async function searchCities(query, { signal } = {}){
    
    const trimmed = query.trim();
    
    if(trimmed.length < 2){
        return [];
    };

    const params = new URLSearchParams({
        name: trimmed,
        count: 5,
        language: 'en',
    });

    const data = await fetchJSON(`${GEOCODING_URL}?${params}`,{signal});
    const results = Array.isArray(data?.results) ? data.results : [];

    return results.map((item)=>({
        id:item.id,
        name:item.name,
        region:item.admin1 ?? region ?? '',
        country:item.country ?? '',
        lat:item.latitude ?? null,
        lon:item.longitude ?? null,
        timezone:item.timezone ?? null,
    }))
}