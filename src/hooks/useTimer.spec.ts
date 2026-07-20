import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useTimer } from "./useTimer";

// Mock de setInterval/clearInterval
vi.useFakeTimers();

describe("useTimer", () => {
  beforeEach(() => {
    vi.clearAllTimers();
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    vi.useFakeTimers();
  });

  it("should initialize with correct default values", () => {
    const { result } = renderHook(() => useTimer(60));

    expect(result.current.timeRemaining).toBe(60);
    expect(result.current.status).toBe("idle");
    expect(result.current.progress).toBe(0);
  });

  it("should start timer correctly", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    expect(result.current.status).toBe("running");
  });

  it("should not start timer if time remaining is 0", () => {
    const { result } = renderHook(() => useTimer(0));

    act(() => {
      result.current.start();
    });

    expect(result.current.status).toBe("idle");
  });

  it("should count down when running", () => {
    const { result } = renderHook(() => useTimer(10));

    act(() => {
      result.current.start();
    });

    // Simuler 1 seconde
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.timeRemaining).toBe(9);
    expect(result.current.progress).toBeCloseTo(10, 0);
  });

  it("should pause timer correctly", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    act(() => {
      result.current.pause();
    });

    expect(result.current.status).toBe("paused");
    expect(result.current.timeRemaining).toBe(59);
  });

  it("should resume timer correctly", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    act(() => {
      result.current.pause();
    });

    act(() => {
      result.current.resume();
    });

    expect(result.current.status).toBe("running");
    expect(result.current.timeRemaining).toBe(59);
  });

  it("should stop timer and reset to initial duration", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    act(() => {
      result.current.stop();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.timeRemaining).toBe(60);
  });

  it("should reset timer correctly", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.timeRemaining).toBe(60);
  });

  it("should complete timer and call onComplete", () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useTimer(2, { onComplete }));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.timeRemaining).toBe(0);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("should call onTick callback", () => {
    const onTick = vi.fn();
    const { result } = renderHook(() => useTimer(5, { onTick }));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onTick).toHaveBeenCalledWith(4);
  });

  it("should calculate progress correctly", () => {
    const { result } = renderHook(() => useTimer(100));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(25000); // 25 secondes
    });

    expect(result.current.progress).toBeCloseTo(25, 0);
  });

  it("should set new duration correctly", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.setDuration(120);
    });

    expect(result.current.timeRemaining).toBe(120);
  });

  it("should stop running timer when setting new duration", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    act(() => {
      result.current.setDuration(120);
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.timeRemaining).toBe(120);
  });

  it("should not pause when not running", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.pause();
    });

    expect(result.current.status).toBe("idle");
  });

  it("should not resume when not paused", () => {
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.resume();
    });

    expect(result.current.status).toBe("idle");
  });

  it("should handle very short durations", () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useTimer(1, { onComplete }));

    act(() => {
      result.current.start();
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.status).toBe("completed");
    expect(onComplete).toHaveBeenCalled();
  });

  it("should handle zero duration initialization", () => {
    const { result } = renderHook(() => useTimer(0));

    expect(result.current.timeRemaining).toBe(0);
    expect(result.current.progress).toBe(0);
    expect(result.current.status).toBe("idle");
  });
});
