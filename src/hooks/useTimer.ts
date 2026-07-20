import { useCallback, useEffect, useRef, useState } from "react";

export type TimerStatus = "idle" | "running" | "paused" | "completed";

interface UseTimerOptions {
  onComplete?: () => void;
  onTick?: (remainingTime: number) => void;
}

interface UseTimerReturn {
  timeRemaining: number;
  status: TimerStatus;
  progress: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
  setDuration: (duration: number) => void;
}

export const useTimer = (
  initialDuration: number = 0,
  options: UseTimerOptions = {},
): UseTimerReturn => {
  const { onComplete, onTick } = options;

  const [duration, setDurationState] = useState(initialDuration);
  const [timeRemaining, setTimeRemaining] = useState(initialDuration);
  const [status, setStatus] = useState<TimerStatus>("idle");

  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const pausedTimeRef = useRef<number | null>(null);

  // Calculer le pourcentage de progression
  const progress =
    duration > 0 ? ((duration - timeRemaining) / duration) * 100 : 0;

  // Nettoyer l'intervalle
  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Démarrer le timer
  const start = useCallback(() => {
    if (timeRemaining <= 0) return;

    setStatus("running");
    startTimeRef.current = Date.now();
    pausedTimeRef.current = null;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - (startTimeRef.current || 0);
      const remaining = duration - Math.floor(elapsed / 1000);

      if (remaining <= 0) {
        setTimeRemaining(0);
        setStatus("completed");
        clearTimer();
        onComplete?.();
      } else {
        setTimeRemaining(remaining);
        onTick?.(remaining);
      }
    }, 1000); // Update every 1000ms, Date.now() ensures accuracy
  }, [timeRemaining, duration, onComplete, onTick, clearTimer]);

  // Mettre en pause
  const pause = useCallback(() => {
    if (status !== "running") return;

    clearTimer();
    setStatus("paused");
    pausedTimeRef.current = timeRemaining;
  }, [status, timeRemaining, clearTimer]);

  // Reprendre
  const resume = useCallback(() => {
    if (status !== "paused") return;

    setStatus("running");
    const pausedTime = pausedTimeRef.current || timeRemaining;
    startTimeRef.current = Date.now() - (duration - pausedTime) * 1000;

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - (startTimeRef.current || 0);
      const remaining = duration - Math.floor(elapsed / 1000);

      if (remaining <= 0) {
        setTimeRemaining(0);
        setStatus("completed");
        clearTimer();
        onComplete?.();
      } else {
        setTimeRemaining(remaining);
        onTick?.(remaining);
      }
    }, 1000);
  }, [status, timeRemaining, duration, onComplete, onTick, clearTimer]);

  // Arrêter
  const stop = useCallback(() => {
    clearTimer();
    setStatus("idle");
    setTimeRemaining(duration);
    startTimeRef.current = null;
    pausedTimeRef.current = null;
  }, [clearTimer, duration]);

  // Reset
  const reset = useCallback(() => {
    clearTimer();
    setStatus("idle");
    setTimeRemaining(duration);
    startTimeRef.current = null;
    pausedTimeRef.current = null;
  }, [clearTimer, duration]);

  // Définir une nouvelle durée
  const setDuration = useCallback(
    (newDuration: number) => {
      setDurationState(newDuration);
      setTimeRemaining(newDuration);
      if (status === "running" || status === "paused") {
        stop();
      }
    },
    [status, stop],
  );

  // Nettoyer à la désactivation du composant
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  // Mettre à jour timeRemaining quand duration change
  useEffect(() => {
    if (status === "idle") {
      setTimeRemaining(duration);
    }
  }, [duration, status]);

  return {
    pause,
    progress,
    reset,
    resume,
    setDuration,
    start,
    status,
    stop,
    timeRemaining,
  };
};
