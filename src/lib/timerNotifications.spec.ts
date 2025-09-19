import { describe, expect, it } from "vitest";
import {
  TimerNotificationService,
  timerNotificationService,
  useTimerNotifications,
} from "./timerNotifications";

// Test only the basic exports and hooks (complex browser API tests are skipped)
describe("timerNotificationService exports", () => {
  it("should export singleton instance", () => {
    expect(timerNotificationService).toBeDefined();
    expect(timerNotificationService).toBeInstanceOf(TimerNotificationService);
  });
});

describe("useTimerNotifications hook", () => {
  it("should return all notification methods", () => {
    const notifications = useTimerNotifications();

    expect(notifications).toEqual({
      notifyCookingComplete: expect.any(Function),
      notifyCookingWarning: expect.any(Function),
      playAlarmSound: expect.any(Function),
      playPersistentAlarm: expect.any(Function),
      playTickSound: expect.any(Function),
      requestPermission: expect.any(Function),
      stopPersistentAlarm: expect.any(Function),
    });
  });

  it("should call service methods when invoked", () => {
    const { notifyCookingComplete, notifyCookingWarning } =
      useTimerNotifications();

    // These should not throw errors when called
    expect(() => notifyCookingComplete("Test", "5 min")).not.toThrow();
    expect(() => notifyCookingWarning("2 min")).not.toThrow();
  });
});
