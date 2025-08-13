import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { showToast } from "@/components/ui/ToastNotification";
import { useTimer } from "@/hooks/useTimer";
import { getTextCookingDuration } from "@/lib/duration";
import { useTimerNotifications } from "@/lib/timerNotifications";
import {
  formatTime,
  formatTimeCompact,
  formatTimeReadable,
  getTimeColor,
} from "@/lib/timerUtils";

interface CookingTimerProps {
  cookingType: string;
  durationMinutes: number;
  weight: number;
  className?: string;
}

export type { CookingTimerProps };

export const CookingTimer = ({
  cookingType,
  durationMinutes,
  weight,
  className = "",
}: CookingTimerProps) => {
  const [hasWarned, setHasWarned] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const {
    playPersistentAlarm,
    stopPersistentAlarm,
    notifyCookingComplete,
    notifyCookingWarning,
    requestPermission,
  } = useTimerNotifications();

  const totalSeconds = Math.round(durationMinutes * 60);

  const { timeRemaining, status, start, pause, resume, stop, reset } = useTimer(
    totalSeconds,
    {
      onComplete: () => {
        playPersistentAlarm();
        notifyCookingComplete(
          cookingType,
          getTextCookingDuration(durationMinutes),
        );
        showToast(
          `🔥 Cuisson terminée ! Votre ${cookingType} est prêt.`,
          "success",
        );
      },
      onTick: (remaining) => {
        // Notification à 5 minutes de la fin
        if (remaining === 300 && !hasWarned && totalSeconds > 300) {
          setHasWarned(true);
          notifyCookingWarning(formatTimeReadable(remaining));
        }
      },
    },
  );

  // Demander les permissions au montage - ENLEVÉ car doit être fait par interaction utilisateur
  // useEffect(() => {
  //   requestPermission();
  // }, [requestPermission]);

  const handleStart = () => {
    // Demander la permission avant de démarrer le timer
    requestPermission()
      .then(() => {
        start();
        showToast("⏱️ Minuterie démarrée", "success");
      })
      .catch(() => {
        // Démarrer quand même le timer même si les notifications ne sont pas autorisées
        start();
        showToast(
          "⏱️ Minuterie démarrée (notifications désactivées)",
          "success",
        );
      });
  };

  const handlePause = () => {
    pause();
    showToast("⏸️ Minuterie en pause", "success");
  };

  const handleResume = () => {
    resume();
    showToast("▶️ Minuterie reprise", "success");
  };

  const handleStop = () => {
    stop();
    stopPersistentAlarm(); // Arrêter l'alarme si elle joue
    setHasWarned(false);
    showToast("⏹️ Minuterie arrêtée", "success");
  };

  const handleReset = () => {
    reset();
    stopPersistentAlarm(); // Arrêter l'alarme si elle joue
    setHasWarned(false);
    showToast("🔄 Minuterie remise à zéro", "success");
  };

  const handleStopAlarm = () => {
    stopPersistentAlarm();
    showToast("🔇 Alarme arrêtée", "success");
  };

  const handleClose = () => {
    if (status === "running") {
      if (
        window.confirm(
          "La minuterie est en cours. Voulez-vous vraiment fermer ?",
        )
      ) {
        stop();
        setIsVisible(false);
      }
    } else {
      setIsVisible(false);
    }
  };

  if (!isVisible) {
    return null;
  }

  const timeColor = getTimeColor(timeRemaining, totalSeconds);
  const canStart = status === "idle" && timeRemaining > 0;
  const canPause = status === "running";
  const canResume = status === "paused";
  const canStop = status === "running" || status === "paused";
  const canReset = status !== "idle" || timeRemaining !== totalSeconds;

  return (
    <div
      className={`bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-xl p-3 min-[400px]:p-4 sm:p-6 shadow-lg ${className}`}
      data-testid="cooking-timer"
    >
      {/* Header avec informations */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg min-[400px]:text-xl">⏲️</span>
            <h3 className="font-bold text-gray-800 text-sm min-[400px]:text-base truncate">
              Minuterie - {cookingType}
            </h3>
          </div>
          <p className="text-xs min-[400px]:text-sm text-gray-600">
            {weight}kg • Durée totale :{" "}
            {getTextCookingDuration(durationMinutes)}
          </p>
        </div>

        <Button
          className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 border-gray-300"
          data-testid="close-timer-button"
          onClick={handleClose}
          size="small"
        >
          ✕
        </Button>
      </div>

      {/* Affichage du temps principal */}
      <div className="text-center mb-4">
        <div
          className={`text-3xl min-[400px]:text-4xl sm:text-5xl font-mono font-bold ${timeColor} mb-2`}
          data-testid="timer-display"
        >
          <span className="hidden min-[400px]:inline">
            {formatTime(timeRemaining)}
          </span>
          <span className="min-[400px]:hidden">
            {formatTimeCompact(timeRemaining)}
          </span>
        </div>

        {status === "completed" ? (
          <div className="text-green-600 font-semibold text-sm min-[400px]:text-base animate-pulse">
            🔥 Cuisson terminée !
          </div>
        ) : (
          <div className="text-gray-600 text-xs min-[400px]:text-sm">
            {status === "running" && "En cours..."}
            {status === "paused" && "En pause"}
            {status === "idle" && "Prêt à démarrer"}
          </div>
        )}
      </div>

      {/* Bouton d'arrêt d'alarme si cuisson terminée */}
      {status === "completed" && (
        <div className="mb-4 text-center">
          <Button
            className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-3 animate-pulse"
            data-testid="stop-alarm-button"
            onClick={handleStopAlarm}
            size="medium"
          >
            🔇 Arrêter l'alarme
          </Button>
        </div>
      )}

      {/* Contrôles - Layout responsive */}
      <div className="space-y-2">
        {/* Boutons principaux */}
        <div className="flex gap-2 justify-center">
          {canStart && (
            <Button
              className="flex-1 min-[400px]:flex-none bg-green-600 hover:bg-green-700 text-white px-3 py-2 min-[400px]:px-4"
              data-testid="timer-start-button"
              onClick={handleStart}
              size="small"
            >
              <span className="text-base mr-1 min-[400px]:mr-2">▶️</span>
              <span className="hidden min-[400px]:inline">Démarrer</span>
              <span className="min-[400px]:hidden">Start</span>
            </Button>
          )}

          {canPause && (
            <Button
              className="flex-1 min-[400px]:flex-none bg-orange-600 hover:bg-orange-700 text-white px-3 py-2 min-[400px]:px-4"
              data-testid="timer-pause-button"
              onClick={handlePause}
              size="small"
            >
              <span className="text-base mr-1 min-[400px]:mr-2">⏸️</span>
              <span className="hidden min-[400px]:inline">Pause</span>
            </Button>
          )}

          {canResume && (
            <Button
              className="flex-1 min-[400px]:flex-none bg-green-600 hover:bg-green-700 text-white px-3 py-2 min-[400px]:px-4"
              data-testid="timer-resume-button"
              onClick={handleResume}
              size="small"
            >
              <span className="text-base mr-1 min-[400px]:mr-2">▶️</span>
              <span className="hidden min-[400px]:inline">Reprendre</span>
              <span className="min-[400px]:hidden">Resume</span>
            </Button>
          )}

          {canStop && (
            <Button
              className="flex-1 min-[400px]:flex-none bg-red-600 hover:bg-red-700 text-white px-3 py-2 min-[400px]:px-4"
              data-testid="timer-stop-button"
              onClick={handleStop}
              size="small"
            >
              <span className="text-base mr-1 min-[400px]:mr-2">⏹️</span>
              <span className="hidden min-[400px]:inline">Arrêter</span>
              <span className="min-[400px]:hidden">Stop</span>
            </Button>
          )}
        </div>

        {/* Bouton reset */}
        {canReset && (
          <div className="flex justify-center">
            <Button
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 px-3 py-1 text-xs min-[400px]:px-4 min-[400px]:py-2"
              data-testid="timer-reset-button"
              onClick={handleReset}
              size="small"
            >
              <span className="mr-1 min-[400px]:mr-2">🔄</span>
              <span className="hidden min-[400px]:inline">Remettre à zéro</span>
              <span className="min-[400px]:hidden">Reset</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
