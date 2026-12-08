import React, { useState } from 'react';
import { useCopy } from '../copy';
import { useSection } from '../store';
import { describe, round, searchPlaces, useForecast } from '../weather';
import { ErrorText, FORM_FIELD, Panel, PRIMARY_BUTTON, SECONDARY_BUTTON } from './ui';

// The Weather module. Fetching lives in src/weather.js.

// ── Choosing a place ────────────────────────────────────────

function PlacePicker({ onPick, onCancel }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const search = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setError(null);
    try {
      setResults(await searchPlaces(query.trim()));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) { setError("This browser can't share your location."); return; }
    setBusy(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      pos => { setBusy(false); onPick({ name: 'My location', detail: '', lat: pos.coords.latitude, lon: pos.coords.longitude }); },
      () => { setBusy(false); setError('Location was blocked or unavailable. Search for your town instead.'); },
      { timeout: 15000, maximumAge: 60 * 60 * 1000 },
    );
  };

  return (
    <div className="space-y-2.5">
      <form onSubmit={search} className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search for your town or city"
          aria-label="Town or city"
          autoFocus
          className={`${FORM_FIELD} min-w-0 flex-1`}
        />
        <button type="submit" disabled={busy || !query.trim()} className={PRIMARY_BUTTON}>Search</button>
      </form>
      {results && !results.length && <p className="text-sm text-ink-muted">No places found. Try another spelling.</p>}
      {results?.length > 0 && (
        <div className="rounded-lg border border-line" role="listbox" aria-label="Places">
          {results.map(p => (
            <button
              key={`${p.lat},${p.lon}`}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => onPick(p)}
              className="block w-full border-b border-line px-3 py-2 text-left last:border-b-0 hover:bg-subtle"
            >
              <span className="text-sm font-medium text-ink">{p.name}</span>
              {p.detail && <span className="text-xs text-ink-muted"> · {p.detail}</span>}
            </button>
          ))}
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-2">
        <button type="button" onClick={useMyLocation} disabled={busy} className={SECONDARY_BUTTON}>📍 Use my location</button>
        {onCancel && <button type="button" onClick={onCancel} className={SECONDARY_BUTTON}>Cancel</button>}
      </div>
      <p className="text-xs text-ink-faint">From Open-Meteo: free, no account. Only the place you choose is sent to it.</p>
    </div>
  );
}

// ── Forecast ────────────────────────────────────────────────

function Forecast({ data, place }) {
  const now = data.current;
  const today = describe(now.weather_code, now.is_day === 1);
  const d = data.daily;

  // The next 12 hours, starting from the current hour (times are local to the place)
  const hourPrefix = now.time.slice(0, 13);
  const start = Math.max(0, data.hourly.time.findIndex(t => t.slice(0, 13) === hourPrefix));
  const hours = data.hourly.time.slice(start, start + 12).map((t, i) => ({
    time: t.slice(11, 16),
    temp: data.hourly.temperature_2m[start + i],
    rain: data.hourly.precipitation_probability[start + i],
    ...describe(data.hourly.weather_code[start + i], data.hourly.is_day[start + i] === 1),
  }));

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="text-4xl leading-none" aria-hidden>{today.emoji}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums text-ink">{round(now.temperature_2m)}°</span>
            <span className="text-sm text-ink-muted">{today.text}</span>
          </div>
          <div className="text-xs text-ink-muted">
            Feels {round(now.apparent_temperature)}° · Wind {round(now.wind_speed_10m)} km/h ·
            H {round(d.temperature_2m_max[0])}° L {round(d.temperature_2m_min[0])}°
          </div>
        </div>
      </div>
      <div className="mt-1 truncate text-xs text-ink-faint">{place.name}{place.detail ? `, ${place.detail}` : ''}</div>

      {/* Next 12 hours */}
      <div className="mt-3 flex gap-1 overflow-x-auto pb-1" aria-label="Next 12 hours">
        {hours.map((h, i) => (
          <div key={h.time} className="flex min-w-[2.75rem] flex-col items-center rounded-lg bg-subtle px-1 py-1.5 text-xs">
            <span className="text-ink-muted">{i === 0 ? 'Now' : h.time.slice(0, 2)}</span>
            <span className="my-0.5 text-base leading-none" title={h.text}>{h.emoji}</span>
            <span className="font-medium tabular-nums text-ink">{round(h.temp)}°</span>
            <span className={`tabular-nums ${h.rain >= 30 ? 'text-accent' : 'text-transparent'}`}>{h.rain}%</span>
          </div>
        ))}
      </div>

      {/* Next 3 days */}
      <div className="mt-3 divide-y divide-line">
        {d.time.slice(1, 4).map((day, i) => {
          const w = describe(d.weather_code[i + 1]);
          const name = new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short' });
          return (
            <div key={day} className="flex items-center gap-3 py-1.5 text-sm">
              <span className="w-10 text-ink-muted">{name}</span>
              <span className="text-base leading-none" title={w.text} aria-hidden>{w.emoji}</span>
              <span className="flex-1 truncate text-xs text-ink-muted">{w.text}</span>
              <span className="w-10 text-right text-xs tabular-nums text-accent">
                {d.precipitation_probability_max[i + 1] >= 30 ? `${d.precipitation_probability_max[i + 1]}%` : ''}
              </span>
              <span className="w-16 text-right tabular-nums text-ink">
                {round(d.temperature_2m_max[i + 1])}° <span className="text-ink-faint">{round(d.temperature_2m_min[i + 1])}°</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function WeatherPanel() {
  const [weather, setWeather] = useSection('weather');
  const [editing, setEditing] = useState(false);
  const forecast = useForecast(weather?.place ?? null);
  const copy = useCopy();
  const place = weather?.place ?? null;

  const pick = (p) => { setWeather(w => ({ ...w, place: p })); setEditing(false); };

  return (
    <Panel title={copy.weather} delay={0.02} editing={editing} onToggleEdit={place ? () => setEditing(e => !e) : undefined}>
      {!place || editing ? (
        <>
          {!place && <p className="mb-2.5 text-sm text-ink-muted">Where should the forecast be for?</p>}
          <PlacePicker onPick={pick} onCancel={place ? () => setEditing(false) : null} />
        </>
      ) : forecast.data ? (
        <Forecast data={forecast.data} place={place} />
      ) : forecast.error ? (
        <div className="space-y-2">
          <ErrorText>{forecast.error}</ErrorText>
          <button type="button" onClick={forecast.reload} className={SECONDARY_BUTTON}>Try again</button>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">Loading the forecast…</p>
      )}
    </Panel>
  );
}
