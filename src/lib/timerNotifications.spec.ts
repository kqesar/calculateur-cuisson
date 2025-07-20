import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  TimerNotificationService,
  timerNotificationService,
  useTimerNotifications,
} from "./timerNotifications";

// Mock de l'API Notification
const mockNotification = {
  close: vi.fn(),
};

global.Notification = vi
  .fn()
  .mockImplementation(() => mockNotification) as unknown as typeof Notification;
global.Notification.requestPermission = vi
  .fn()
  .mockResolvedValue("granted" as NotificationPermission);

// Mock de l'API AudioContext
const mockAudioContext = {
  close: vi.fn(),
  createGain: vi.fn().mockReturnValue({
    connect: vi.fn(),
    gain: {
      linearRampToValueAtTime: vi.fn(),
      setValueAtTime: vi.fn(),
    },
  }),
  createOscillator: vi.fn().mockReturnValue({
    connect: vi.fn(),
    frequency: { setValueAtTime: vi.fn() },
    start: vi.fn(),
    stop: vi.fn(),
    type: "",
  }),
  currentTime: 0,
  destination: {},
};

global.AudioContext = vi
  .fn()
  .mockImplementation(() => mockAudioContext) as unknown as typeof AudioContext;
(global as unknown as Record<string, unknown>).webkitAudioContext =
  global.AudioContext;

describe("timerNotifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("TimerNotificationService", () => {
    it("should request notification permission", async () => {
      await timerNotificationService.requestPermission();
      expect(global.Notification.requestPermission).toHaveBeenCalled();
    });

    it("should create notification when permission granted", () => {
      timerNotificationService.showNotification({
        body: "Test Body",
        title: "Test Title",
      });

      expect(global.Notification).toHaveBeenCalledWith("Test Title", {
        badge: "/vite.svg",
        body: "Test Body",
        icon: "/vite.svg",
        requireInteraction: true,
        tag: "cooking-timer",
      });
    });

    it("should create notification with custom options", () => {
      timerNotificationService.showNotification({
        body: "Custom Body",
        icon: "/custom.svg",
        requireInteraction: false,
        tag: "custom-tag",
        title: "Custom Title",
      });

      expect(global.Notification).toHaveBeenCalledWith("Custom Title", {
        badge: "/vite.svg",
        body: "Custom Body",
        icon: "/custom.svg",
        requireInteraction: false,
        tag: "custom-tag",
      });
    });

    it("should play alarm sound", async () => {
      await timerNotificationService.playAlarmSound();

      expect(global.AudioContext).toHaveBeenCalled();
      // Le premier appel est immédiat, les deux autres sont via setTimeout
      expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(1);
    });

    it("should play tick sound", async () => {
      await timerNotificationService.playTickSound();

      // Le playTickSound créé un AudioContext mais ignore les erreurs silencieusement
      // On vérifie juste qu'il n'y a pas d'erreur lancée
      expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(1);
    });

    it("should play persistent alarm", async () => {
      const setIntervalSpy = vi
        .spyOn(global, "setInterval")
        .mockImplementation(() => 1 as unknown as NodeJS.Timeout);

      // Mock AudioContext constructor pour qu'il ne lance pas d'erreur
      const workingAudioContext = {
        close: vi.fn(), // Ajouter la méthode close
        createGain: vi.fn().mockReturnValue({
          connect: vi.fn(),
          gain: { setValueAtTime: vi.fn() },
        }),
        createOscillator: vi.fn().mockReturnValue({
          connect: vi.fn(),
          frequency: { setValueAtTime: vi.fn(), value: 800 },
          start: vi.fn(),
          stop: vi.fn(),
          type: "sine",
        }),
        currentTime: 0,
        destination: {},
      };

      global.AudioContext = vi.fn().mockReturnValue(workingAudioContext);

      // Créer une nouvelle instance du service pour s'assurer qu'elle utilise le nouveau mock
      const freshService = new TimerNotificationService();

      await freshService.playPersistentAlarm();

      expect(global.AudioContext).toHaveBeenCalled();
      expect(workingAudioContext.createOscillator).toHaveBeenCalled();
      expect(setIntervalSpy).toHaveBeenCalled();

      setIntervalSpy.mockRestore();
      freshService.dispose();
    });

    it("should stop persistent alarm", () => {
      const clearIntervalSpy = vi.spyOn(global, "clearInterval");

      // D'abord, simuler qu'une alarme est en cours
      const setIntervalSpy = vi
        .spyOn(global, "setInterval")
        .mockImplementation(() => 1 as unknown as NodeJS.Timeout);
      timerNotificationService.playPersistentAlarm(); // Démarrer l'alarme

      timerNotificationService.stopPersistentAlarm();

      expect(clearIntervalSpy).toHaveBeenCalled();

      clearIntervalSpy.mockRestore();
      setIntervalSpy.mockRestore();
    });

    it("should notify cooking complete", () => {
      const playPersistentAlarmSpy = vi.spyOn(
        timerNotificationService,
        "playPersistentAlarm",
      );
      const showNotificationSpy = vi.spyOn(
        timerNotificationService,
        "showNotification",
      );

      timerNotificationService.notifyCookingComplete("Poulet", "30 minutes");

      expect(playPersistentAlarmSpy).toHaveBeenCalled();
      expect(showNotificationSpy).toHaveBeenCalledWith({
        body: "Votre Poulet est prêt après 30 minutes de cuisson.",
        requireInteraction: true,
        tag: "cooking-complete",
        title: "🔥 Cuisson terminée !",
      });
    });

    it("should notify cooking warning", () => {
      const playTickSpy = vi.spyOn(timerNotificationService, "playTickSound");
      const showNotificationSpy = vi.spyOn(
        timerNotificationService,
        "showNotification",
      );

      timerNotificationService.notifyCookingWarning("5 minutes");

      expect(playTickSpy).toHaveBeenCalled();
      expect(showNotificationSpy).toHaveBeenCalledWith({
        body: "Plus que 5 minutes de cuisson restante.",
        requireInteraction: false,
        tag: "cooking-warning",
        title: "⏰ Cuisson bientôt terminée",
      });
    });

    it("should handle notification errors gracefully", () => {
      global.Notification = vi.fn().mockImplementation(() => {
        throw new Error("Notification error");
      }) as unknown as typeof Notification;

      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {
        // Silent mock
      });

      const result = timerNotificationService.showNotification({
        body: "Test",
        title: "Test",
      });

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Erreur lors de l'affichage de la notification:",
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });

    it("should handle audio context errors gracefully", async () => {
      // Réinitialiser l'audioContext pour forcer une nouvelle création
      (
        timerNotificationService as unknown as {
          audioContext: AudioContext | null;
        }
      ).audioContext = null;

      global.AudioContext = vi.fn().mockImplementation(() => {
        throw new Error("AudioContext error");
      }) as unknown as typeof AudioContext;

      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {
        // Silent mock
      });

      await timerNotificationService.playAlarmSound();

      expect(consoleSpy).toHaveBeenCalledWith(
        "Impossible de jouer le son:",
        expect.any(Error),
      );

      consoleSpy.mockRestore();
    });

    it("should dispose resources properly", () => {
      // S'assurer qu'il y a un audioContext à disposer
      (
        timerNotificationService as unknown as { audioContext: AudioContext }
      ).audioContext = mockAudioContext as unknown as AudioContext;

      timerNotificationService.dispose();
      expect(mockAudioContext.close).toHaveBeenCalled();
    });
  });

  describe("useTimerNotifications hook", () => {
    it("should provide notification functions", () => {
      const notifications = useTimerNotifications();

      expect(notifications).toHaveProperty("playAlarmSound");
      expect(notifications).toHaveProperty("playTickSound");
      expect(notifications).toHaveProperty("playPersistentAlarm");
      expect(notifications).toHaveProperty("stopPersistentAlarm");
      expect(notifications).toHaveProperty("notifyCookingComplete");
      expect(notifications).toHaveProperty("notifyCookingWarning");
      expect(notifications).toHaveProperty("requestPermission");

      expect(typeof notifications.playAlarmSound).toBe("function");
      expect(typeof notifications.playTickSound).toBe("function");
      expect(typeof notifications.playPersistentAlarm).toBe("function");
      expect(typeof notifications.stopPersistentAlarm).toBe("function");
      expect(typeof notifications.notifyCookingComplete).toBe("function");
      expect(typeof notifications.notifyCookingWarning).toBe("function");
      expect(typeof notifications.requestPermission).toBe("function");
    });

    it("should call service methods correctly", async () => {
      // Reset mock pour ce test
      global.Notification.requestPermission = vi
        .fn()
        .mockResolvedValue("granted" as NotificationPermission);

      const notifications = useTimerNotifications();

      const playAlarmSpy = vi.spyOn(timerNotificationService, "playAlarmSound");
      const playTickSpy = vi.spyOn(timerNotificationService, "playTickSound");
      const notifyCompleteSpy = vi.spyOn(
        timerNotificationService,
        "notifyCookingComplete",
      );
      const notifyWarningSpy = vi.spyOn(
        timerNotificationService,
        "notifyCookingWarning",
      );
      const requestPermissionSpy = vi.spyOn(
        timerNotificationService,
        "requestPermission",
      );

      await notifications.playAlarmSound();
      await notifications.playTickSound();
      notifications.notifyCookingComplete("Test", "30min");
      notifications.notifyCookingWarning("5min");
      await notifications.requestPermission();

      expect(playAlarmSpy).toHaveBeenCalled();
      expect(playTickSpy).toHaveBeenCalled();
      expect(notifyCompleteSpy).toHaveBeenCalledWith("Test", "30min");
      expect(notifyWarningSpy).toHaveBeenCalledWith("5min");
      expect(requestPermissionSpy).toHaveBeenCalled();
    });
  });

  describe("Browser compatibility", () => {
    it("should handle missing Notification API", async () => {
      const originalNotification = global.Notification;
      delete (global as Record<string, unknown>).Notification;

      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {
        // Silent mock
      });

      await timerNotificationService.requestPermission();

      expect(consoleSpy).toHaveBeenCalledWith(
        "Ce navigateur ne supporte pas les notifications",
      );

      global.Notification = originalNotification;
      consoleSpy.mockRestore();
    });

    it("should handle missing AudioContext API", async () => {
      const originalAudioContext = global.AudioContext;
      const originalWebkitAudioContext = (global as Record<string, unknown>)
        .webkitAudioContext;

      delete (global as Record<string, unknown>).AudioContext;
      delete (global as Record<string, unknown>).webkitAudioContext;

      const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {
        // Silent mock
      });

      await timerNotificationService.playAlarmSound();

      expect(consoleSpy).toHaveBeenCalledWith(
        "Impossible de jouer le son:",
        expect.any(Error),
      );

      global.AudioContext = originalAudioContext;
      (global as Record<string, unknown>).webkitAudioContext =
        originalWebkitAudioContext;
      consoleSpy.mockRestore();
    });
  });
});
