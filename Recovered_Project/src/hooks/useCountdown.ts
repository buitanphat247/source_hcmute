import { useEffect, useState } from 'react';

/**
 * Reconstructed from Metro Module 2055 (useCountdown)
 */
export function useCountdown(durationSeconds: number): {
  secondsLeft: number;
  formatted: string;
} {
  const [secondsLeft, setSecondsLeft] = useState<number>(Math.max(0, durationSeconds));

  useEffect(() => {
    setSecondsLeft(Math.max(0, durationSeconds));
  }, [durationSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return { secondsLeft, formatted };
}

