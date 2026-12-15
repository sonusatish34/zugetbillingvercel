"use client";

import React, { createContext, useContext, useMemo } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';

const MapsContext = createContext<{ isLoaded: boolean }>({ isLoaded: false });

// FIX: Cast array explicitly to stop strict type compiler mismatch flags
const GLOBAL_MAP_LIBRARIES = ["drawing"] as any;

export function GoogleMapsProvider({ children }: { children: React.ReactNode }) {
  const loaderOptions = useMemo(() => ({
    id: 'google-map-script',
    googleMapsApiKey: 'AIzaSyCAZmk-lXeb9OA1ebQIvgfUvE2a-3BfN40',
    libraries: GLOBAL_MAP_LIBRARIES,
  }), []);

  const { isLoaded } = useJsApiLoader(loaderOptions);

  return (
    <MapsContext.Provider value={{ isLoaded }}>
      {children}
    </MapsContext.Provider>
  );
}

export const useMapsContext = () => useContext(MapsContext);