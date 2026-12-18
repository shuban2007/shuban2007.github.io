"use client";

export interface WeatherTelemetry {
  locationLabel: string;
  tempC: number;
  conditionLabel: string;
  seasonSuggestion: "summer" | "winter" | "rain" | "beach";
  weatherCode: number;
  source: "gps" | "preset";
  updatedAtLabel: string;
}

export type WeatherStatus = "idle" | "locating" | "ready" | "denied" | "error";

export function describeWeatherCode(code: number, tempC: number): {
  label: string;
  season: "summer" | "winter" | "rain" | "beach";
} {
  // WMO weather codes from Open-Meteo
  if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) ||
    (code >= 95 && code <= 99)
  ) {
    return { label: code >= 95 ? "Thunderstorm" : "Rain Showers", season: "rain" };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86 || tempC <= 13) {
    return { label: tempC <= 6 ? "Snow / Cold" : "Crisp Winter", season: "winter" };
  }
  if (code === 0 || code === 1) {
    return {
      label: tempC >= 27 ? "Sunny Warm" : "Clear Sky",
      season: tempC >= 27 ? "summer" : "beach",
    };
  }
  if (code === 2 || code === 3) {
    return { label: "Partly Cloudy", season: tempC >= 26 ? "summer" : "beach" };
  }
  if (code === 45 || code === 48) {
    return { label: "Misty Fog", season: "rain" };
  }
  return { label: "Clear Breeze", season: "beach" };
}

export async function fetchWeatherForCoords(
  lat: number,
  lon: number,
  fallbackCity?: string,
  source: "gps" | "preset" = "gps"
): Promise<WeatherTelemetry> {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
    4
  )}&longitude=${lon.toFixed(4)}&current=temperature_2m,weather_code&timezone=auto`;

  let tempC = 28;
  let weatherCode = 1;

  try {
    const wRes = await fetch(weatherUrl, { cache: "no-store" });
    if (wRes.ok) {
      const wData = (await wRes.json()) as {
        current?: { temperature_2m?: number; weather_code?: number };
      };
      if (typeof wData.current?.temperature_2m === "number") {
        tempC = Math.round(wData.current.temperature_2m);
      }
      if (typeof wData.current?.weather_code === "number") {
        weatherCode = wData.current.weather_code;
      }
    }
  } catch {
    // Graceful offline/sandbox fallback
  }

  let locationLabel = fallbackCity ?? `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
  if (!fallbackCity) {
    try {
      const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(
        4
      )}&longitude=${lon.toFixed(4)}&localityLanguage=en`;
      const gRes = await fetch(geoUrl, { cache: "no-store" });
      if (gRes.ok) {
        const gData = (await gRes.json()) as {
          city?: string;
          locality?: string;
          principalSubdivision?: string;
          countryCode?: string;
        };
        const place = gData.city || gData.locality || gData.principalSubdivision;
        if (place) {
          locationLabel = gData.countryCode ? `${place}, ${gData.countryCode}` : place;
        }
      }
    } catch {
      // Keep coordinate label if reverse lookup fails
    }
  }

  const desc = describeWeatherCode(weatherCode, tempC);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");

  return {
    locationLabel,
    tempC,
    conditionLabel: desc.label,
    seasonSuggestion: desc.season,
    weatherCode,
    source,
    updatedAtLabel: `${hh}:${mm}`,
  };
}

export const CITY_FALLBACK_PRESETS = [
  { label: "Mumbai, IN", lat: 19.076, lon: 72.8777 },
  { label: "Tokyo, JP", lat: 35.6762, lon: 139.6503 },
  { label: "London, UK", lat: 51.5072, lon: -0.1276 },
  { label: "Reykjavik, IS", lat: 64.1466, lon: -21.9426 },
] as const;
