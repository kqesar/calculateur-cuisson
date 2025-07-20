// Service de gestion des notifications et sons pour le timer de cuisson

export type NotificationPermission = "granted" | "denied" | "default";

interface TimerNotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  requireInteraction?: boolean;
}

class TimerNotificationService {
  private audioContext: AudioContext | null = null;
  private hasPermission = false;

  constructor() {
    this.requestPermission();
  }

  // Demander la permission pour les notifications
  async requestPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) {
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
          window.AudioContext || (window as any).webkitAudioContext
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

  // Jouer un son de tick (plus discret)
  async playTickSound(): Promise<void> {
    try {
      await this.createNotificationSound(400, 50);
    } catch (error) {
      // Son optionnel, on ignore les erreurs
    }
  }

  // Afficher une notification système
  showNotification(options: TimerNotificationOptions): Notification | null {
    if (!this.hasPermission || !("Notification" in window)) {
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
    this.playAlarmSound();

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
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Instance singleton
export const timerNotificationService = new TimerNotificationService();

// Hook pour utiliser le service dans les composants React
export const useTimerNotifications = () => {
  return {
    notifyCookingComplete: (cookingType: string, duration: string) =>
      timerNotificationService.notifyCookingComplete(cookingType, duration),
    notifyCookingWarning: (remainingTime: string) =>
      timerNotificationService.notifyCookingWarning(remainingTime),
    playAlarmSound: () => timerNotificationService.playAlarmSound(),
    playTickSound: () => timerNotificationService.playTickSound(),
    requestPermission: () => timerNotificationService.requestPermission(),
  };
};
