// Weather from Open-Meteo (open-meteo.com): free, no account or key. Only the
// place you choose is sent to it. Shared by the Weather panel and Today at a
// glance, with one cached request per place.
import { useCallback, useEffect, useState } from 'react';

const REFRESH_MS = 30 * 60 * 1000;

// WMO weather codes → [emoji by day, emoji by night, description]
const CODES = {
  0: ['☀️', '🌙', 'Clear'],
  1: ['🌤️', '🌙', 'Mostly clear'],
  2: ['⛅', '☁️', 'Partly cloudy'],
  3: ['☁️', '☁️', 'Overcast'],
  45: ['🌫️', '🌫️', 'Fog'], 48: ['🌫️', '🌫️', 'Freezing fog'],
  51: ['🌦️', '🌧️', 'Light drizzle'], 53: ['🌦️', '🌧️', 'Drizzle'], 55: ['🌧️', '🌧️', 'Heavy drizzle'],
  56: ['🌧️', '🌧️', 'Freezing drizzle'], 57: ['🌧️', '🌧️', 'Freezing drizzle'],
  61: ['🌦️', '🌧️', 'Light rain'], 63: ['🌧️', '🌧️', 'Rain'], 65: ['🌧️', '🌧️', 'Heavy rain'],
  66: ['🌧️', '🌧️', 'Freezing rain'], 67: ['🌧️', '🌧️', 'Freezing rain'],
  71: ['🌨️', '🌨️', 'Light snow'], 73: ['🌨️', '🌨️', 'Snow'], 75: ['❄️', '❄️', 'Heavy snow'], 77: ['🌨️', '🌨️', 'Snow grains'],
  80: ['🌦️', '🌧️', 'Showers'], 81: ['🌧️', '🌧️', 'Showers'], 82: ['⛈️', '⛈️', 'Heavy showers'],
  85: ['🌨️', '🌨️', 'Snow showers'], 86: ['🌨️', '🌨️', 'Snow showers'],
  95: ['⛈️', '⛈️', 'Thunderstorm'], 96: ['⛈️', '⛈️', 'Thunderstorm, hail'], 99: ['⛈️', '⛈️', 'Thunderstorm, hail'],
};
export const describe = (code, isDay = true) => {
  const [day, night, text] = CODES[code] ?? ['🌡️', '🌡️', 'Unknown'];
  return { emoji: isDay ? day : night, text };
};

export const round = (n) => Math.round(n);

export async function fetchForecast({ lat, lon }) {
  const params = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: 'auto', forecast_days: '4',
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`Weather service error (${res.status})`);
  return res.json();
}

export async function searchPlaces(name) {
  const params = new URLSearchParams({ name, count: '6', language: 'en', format: 'json' });
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  if (!res.ok) throw new Error(`Place search error (${res.status})`);
  const data = await res.json();
  return (data.results ?? []).map(r => ({
    name: r.name,
    detail: [r.admin1, r.country].filter(Boolean).join(', '),
    lat: r.latitude,
    lon: r.longitude,
  }));
}

// ── Shared, cached forecast ─────────────────────────────────

const cache = new Map(); // "lat,lon" → { at, data, pending }

async function cachedForecast(place, fresh) {
  const key = `${place.lat},${place.lon}`;
  const hit = cache.get(key);
  if (hit?.pending) return hit.pending;
  if (!fresh && hit?.data && Date.now() - hit.at < REFRESH_MS / 2) return hit.data;
  const pending = fetchForecast(place)
    .then(data => { cache.set(key, { at: Date.now(), data }); return data; })
    .catch(err => { cache.delete(key); throw err; });
  cache.set(key, { ...hit, pending });
  return pending;
}

// The forecast for `place` (or nothing if null): refreshed every 30 minutes
// and when you come back to the tab. reload() fetches it again now.
export function useForecast(place) {
  const [state, setState] = useState({ data: null, error: null, loading: false });
  const lat = place?.lat;
  const lon = place?.lon;

  const load = useCallback(async (fresh = false) => {
    if (lat == null || lon == null) return;
    setState(s => ({ ...s, loading: true }));
    try {
      setState({ data: await cachedForecast({ lat, lon }, fresh), error: null, loading: false });
    } catch {
      setState(s => ({ ...s, error: "Couldn't load the weather. Check your connection.", loading: false }));
    }
  }, [lat, lon]);

  useEffect(() => {
    setState({ data: null, error: null, loading: false });
    if (lat == null || lon == null) return undefined;
    load();
    const timer = setInterval(() => load(), REFRESH_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [lat, lon, load]);

  return { ...state, reload: () => load(true) };
}
