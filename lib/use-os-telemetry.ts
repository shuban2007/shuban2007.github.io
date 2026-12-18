"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { AudioState, audioManager } from "@/lib/audio-manager";
import {
  WeatherTelemetry,
  WeatherStatus,
  fetchWeatherForCoords,
} from "@/lib/weather-location";

const KEY_TIME_FMT = "shuban_os_time_fmt";
const KEY_TEMP_UNIT = "shuban_os_temp_unit";

export function useOsTelemetry() {
  const [audioState, setAudioState] = useState<AudioState>(() =>
    audioManager.getState()
  );
  const [nowDate, setNowDate] = useState<Date>(() => new Date(2026, 11, 18, 14, 35, 0));
  const [timeFormat, setTimeFormatState] = useState<"12h" | "24h">("24h");
  const [tempUnit, setTempUnitState] = useState<"C" | "F">("C");
  const [weather, setWeather] = useState<WeatherTelemetry | null>(null);
  const [weatherStatus, setWeatherStatus] = useState<WeatherStatus>("idle");
  const geoRequestedRef = useRef(false);

  const requestGpsWeather = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setWeatherStatus("error");
      return;
    }
    setWeatherStatus("locating");
    try {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const telemetry = await fetchWeatherForCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            undefined,
            "gps"
          );
          setWeather(telemetry);
          setWeatherStatus("ready");
        },
        () => {
          setWeatherStatus("denied");
        },
        { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
      );
    } catch {
      setWeatherStatus("error");
    }
  }, []);

  const selectCityPreset = useCallback(
    async (city: { label: string; lat: number; lon: number }) => {
      setWeatherStatus("locating");
      const telemetry = await fetchWeatherForCoords(
        city.lat,
        city.lon,
        city.label,
        "preset"
      );
      setWeather(telemetry);
      setWeatherStatus("ready");
    },
    []
  );

  const setTimeFormat = useCallback((fmt: "12h" | "24h") => {
    setTimeFormatState(fmt);
    try {
      window.localStorage.setItem(KEY_TIME_FMT, fmt);
    } catch {
      // ignore
    }
  }, []);

  const toggleTempUnit = useCallback(() => {
    setTempUnitState((prev) => {
      const next = prev === "C" ? "F" : "C";
      try {
        window.localStorage.setItem(KEY_TEMP_UNIT, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  useEffect(() => {
    audioManager.hydrateFromStorage();
    const unsubAudio = audioManager.subscribe((snap) => {
      setAudioState(snap);
    });

    const raf = window.requestAnimationFrame(() => {
      setNowDate(new Date());
      try {
        const savedFmt = window.localStorage.getItem(KEY_TIME_FMT);
        if (savedFmt === "12h" || savedFmt === "24h") {
          setTimeFormatState(savedFmt);
        }
        const savedUnit = window.localStorage.getItem(KEY_TEMP_UNIT);
        if (savedUnit === "C" || savedUnit === "F") {
          setTempUnitState(savedUnit);
        }
      } catch {
        // ignore
      }
      if (!geoRequestedRef.current) {
        geoRequestedRef.current = true;
        requestGpsWeather();
      }
    });

    const clockTick = window.setInterval(() => {
      setNowDate(new Date());
    }, 1000);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(clockTick);
      unsubAudio();
    };
  }, [requestGpsWeather]);

  return {
    audioState,
    nowDate,
    timeFormat,
    setTimeFormat,
    tempUnit,
    toggleTempUnit,
    weather,
    weatherStatus,
    requestGpsWeather,
    selectCityPreset,
  };
}
