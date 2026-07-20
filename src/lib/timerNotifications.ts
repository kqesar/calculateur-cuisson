// Service de gestion des notifications et sons pour le timer de cuisson

export type NotificationPermission = "granted" | "denied" | "default";

interface TimerNotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  requireInteraction?: boolean;
}

// Extension du type Window pour WebKit AudioContext
declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

export class TimerNotificationService {
  private audioContext: AudioContext | null = null;
  private hasPermission = false;
  private alarmInterval: number | null = null;
  private currentVolume = 0.1;
  private isAlarmPlaying = false;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private flashInterval: number | null = null;
  private originalTitle = "";

  constructor() {
    this.requestPermission();
    this.originalTitle = document.title;
  }

  // Demander la permission pour les notifications
  async requestPermission(): Promise<NotificationPermission> {
    if (
      !("Notification" in window) ||
      typeof Notification !== "function" ||
      typeof Notification.requestPermission !== "function"
    ) {
      console.warn("Ce navigateur ne supporte pas les notifications");
      return "denied";
    }

    const permission = await Notification.requestPermission();
    this.hasPermission = permission === "granted";
    return permission;
  }

  // Créer un son de notification avec Web Audio API
  private async createNotificationSound(
    frequency: number = 800,
    duration: number = 500,
  ): Promise<void> {
    try {
      if (!this.audioContext) {
        this.audioContext = new (
          window.AudioContext || window.webkitAudioContext
        )();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.setValueAtTime(
        frequency,
        this.audioContext.currentTime,
      );
      oscillator.type = "sine";

      // Fade in/out pour éviter les clics
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(
        0.3,
        this.audioContext.currentTime + 0.01,
      );
      gainNode.gain.linearRampToValueAtTime(
        0,
        this.audioContext.currentTime + duration / 1000,
      );

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration / 1000);
    } catch (error) {
      console.warn("Impossible de jouer le son:", error);
    }
  }

  // Jouer le son d'alarme (séquence de bips)
  async playAlarmSound(): Promise<void> {
    try {
      // Séquence de 3 bips
      await this.createNotificationSound(800, 200);
      setTimeout(() => this.createNotificationSound(1000, 200), 300);
      setTimeout(() => this.createNotificationSound(800, 200), 600);
    } catch (error) {
      console.warn("Erreur lors de la lecture du son d'alarme:", error);
    }
  }

  // Jouer l'alarme persistante avec volume croissant
  async playPersistentAlarm(): Promise<void> {
    if (this.isAlarmPlaying) {
      return;
    }

    this.isAlarmPlaying = true;
    this.currentVolume = 0.1;

    try {
      if (!this.audioContext) {
        this.audioContext = new (
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext
        )();
      }

      // Créer oscillateur et gain pour l'alarme continue
      this.oscillator = this.audioContext.createOscillator();
      this.gainNode = this.audioContext.createGain();

      this.oscillator.connect(this.gainNode);
      this.gainNode.connect(this.audioContext.destination);

      // Fréquence qui alterne entre 800Hz et 1000Hz
      this.oscillator.frequency.setValueAtTime(
        800,
        this.audioContext.currentTime,
      );
      this.oscillator.type = "sine";

      // Volume initial
      this.gainNode.gain.setValueAtTime(
        this.currentVolume,
        this.audioContext.currentTime,
      );

      // Démarrer l'oscillateur
      this.oscillator.start(this.audioContext.currentTime);

      // Intervalle pour augmenter le volume et changer la fréquence
      this.alarmInterval = window.setInterval(() => {
        if (this.oscillator && this.gainNode && this.audioContext) {
          // Augmenter le volume progressivement jusqu'à 0.8
          this.currentVolume = Math.min(this.currentVolume + 0.05, 0.8);
          this.gainNode.gain.setValueAtTime(
            this.currentVolume,
            this.audioContext.currentTime,
          );

          // Alterner la fréquence pour effet d'alarme
          const newFreq = this.oscillator.frequency.value === 800 ? 1000 : 800;
          this.oscillator.frequency.setValueAtTime(
            newFreq,
            this.audioContext.currentTime,
          );
        }
      }, 500);
    } catch (error) {
      console.warn("Erreur lors de la lecture de l'alarme persistante:", error);
      this.isAlarmPlaying = false;
    }
  }

  // Arrêter l'alarme persistante
  stopPersistentAlarm(): void {
    this.isAlarmPlaying = false;

    if (this.alarmInterval) {
      clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }

    if (this.oscillator) {
      try {
        this.oscillator.stop();
      } catch (__error) {}
      this.oscillator = null;
    }

    if (this.gainNode) {
      this.gainNode = null;
    }

    this.currentVolume = 0.1;
    this.stopTitleFlash();
  }

  // Démarrer le flash du titre pour alerte visuelle
  private startTitleFlash(): void {
    if (this.flashInterval) return;

    let isFlashing = false;
    this.flashInterval = window.setInterval(() => {
      document.title = isFlashing
        ? this.originalTitle
        : "🔥 CUISSON TERMINÉE! 🔥";
      isFlashing = !isFlashing;
    }, 1000);
  }

  // Arrêter le flash du titre
  private stopTitleFlash(): void {
    if (this.flashInterval) {
      clearInterval(this.flashInterval);
      this.flashInterval = null;
    }
    document.title = this.originalTitle;
  }

  // Jouer un son de tick (plus discret)
  async playTickSound(): Promise<void> {
    try {
      await this.createNotificationSound(400, 50);
    } catch (_error) {
      // Son optionnel, on ignore les erreurs
    }
  }

  // Afficher une notification système
  showNotification(options: TimerNotificationOptions): Notification | null {
    if (
      !this.hasPermission ||
      !("Notification" in window) ||
      typeof Notification !== "function"
    ) {
      return null;
    }

    try {
      const notification = new Notification(options.title, {
        badge: "/vite.svg",
        body: options.body,
        icon: options.icon || "/vite.svg",
        requireInteraction: options.requireInteraction ?? true,
        tag: options.tag || "cooking-timer",
      });

      // Auto-fermer après 10 secondes si pas d'interaction requise
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 10000);
      }

      return notification;
    } catch (error) {
      console.warn("Erreur lors de l'affichage de la notification:", error);
      return null;
    }
  }

  // Notification de fin de cuisson
  notifyCookingComplete(cookingType: string, duration: string): void {
    this.playPersistentAlarm();
    this.startTitleFlash();

    this.showNotification({
      body: `Votre ${cookingType} est prêt après ${duration} de cuisson.`,
      requireInteraction: true,
      tag: "cooking-complete",
      title: "🔥 Cuisson terminée !",
    });
  }

  // Notification d'avertissement (5 minutes restantes)
  notifyCookingWarning(remainingTime: string): void {
    this.playTickSound();

    this.showNotification({
      body: `Plus que ${remainingTime} de cuisson restante.`,
      requireInteraction: false,
      tag: "cooking-warning",
      title: "⏰ Cuisson bientôt terminée",
    });
  }

  // Nettoyer les ressources
  dispose(): void {
    this.stopPersistentAlarm();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Lazy singleton - n'est créé qu'à la première utilisation
let _timerNotificationService: TimerNotificationService | null = null;
export const getTimerNotificationService = (): TimerNotificationService => {
  if (!_timerNotificationService) {
    _timerNotificationService = new TimerNotificationService();
  }
  return _timerNotificationService;
};

// Hook pour utiliser le service dans les composants React
export const useTimerNotifications = () => {
  return {
    notifyCookingComplete: (cookingType: string, duration: string) =>
      getTimerNotificationService().notifyCookingComplete(
        cookingType,
        duration,
      ),
    notifyCookingWarning: (remainingTime: string) =>
      getTimerNotificationService().notifyCookingWarning(remainingTime),
    playPersistentAlarm: () =>
      getTimerNotificationService().playPersistentAlarm(),
    requestPermission: () => getTimerNotificationService().requestPermission(),
    stopPersistentAlarm: () =>
      getTimerNotificationService().stopPersistentAlarm(),
  };
};
