import { useState, useEffect, useCallback } from 'react';
import { getCurrentMinutes } from './time';

const REFRESH_INTERVAL_MS = 60_000;

export function useCurrentTime(): [number, (value: number) => void] {
  const [currentTime, setCurrentTime] = useState(getCurrentMinutes);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrentTime(getCurrentMinutes());
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const manualSet = useCallback((value: number) => {
    setCurrentTime(value);
  }, []);

  return [currentTime, manualSet];
}
