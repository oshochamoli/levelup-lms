export type Weather = { city: string; country: string; temperature: number; wind: number };
export type WeatherResult = { ok: true; weather: Weather } | { ok: false; reason: "city" | "network" };

/** The real thing the lab builds. `leg` is told about each trip, so the screen can show it. */
export async function getWeather(city: string, leg: (to: "geo" | "sky", trip: Promise<unknown>) => Promise<void>): Promise<WeatherResult> {
  const ask = async (url: string) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Replied ${res.status}`);
    return res.json();
  };
  try {
    const place = ask(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`);
    place.catch(() => {}); // a failure is read below, after the parcel has landed
    await leg("geo", place);
    const hit = (await place).results?.[0];
    if (!hit) return { ok: false, reason: "city" };
    const sky = ask(`https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&current=temperature_2m,wind_speed_10m`);
    sky.catch(() => {});
    await leg("sky", sky);
    const { current } = await sky;
    return { ok: true, weather: { city: hit.name, country: hit.country ?? "", temperature: current.temperature_2m, wind: current.wind_speed_10m } };
  } catch {
    return { ok: false, reason: "network" };
  }
}
