import { useState, useRef, useCallback, useEffect } from 'react';

interface TimerResult {
  readonly elapsed: number;
  readonly isRunning: boolean;
  readonly start: () => void;
  readonly stop: () => void;
  readonly reset: () => void;
}

export const useTimer = (startTime: number | null, isComplete: boolean): TimerResult => {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsed(Date.now() - (startTime ?? Date.now()));
    }, 1000);
  }, [startTime]);

  const stop = useCallback(() => {
    clearTimer();
    setIsRunning(false);
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    setElapsed(0);
  }, [clearTimer]);

  useEffect(() => {
    if (startTime && !isComplete) {
      setElapsed(Date.now() - startTime);
      start();
    }
    if (isComplete) {
      stop();
    }
    return clearTimer;
  }, [startTime, isComplete, start, stop, clearTimer]);

  return { elapsed, isRunning, start, stop, reset };
};
