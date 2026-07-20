import {
  BellOff,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Square,
  Timer,
  X,
} from "lucide-react";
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
        if (remaining === 300 && !hasWarned && totalSeconds > 300) {
          setHasWarned(true);
          notifyCookingWarning(formatTimeReadable(remaining));
        }
      },
    },
  );

  const handleStart = () => {
    requestPermission()
      .then(() => {
        start();
        showToast("⏱️ Minuterie démarrée", "success");
      })
      .catch(() => {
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
    stopPersistentAlarm();
    setHasWarned(false);
    showToast("⏹️ Minuterie arrêtée", "success");
  };

  const handleReset = () => {
    reset();
    stopPersistentAlarm();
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
      className={`bg-blue-50/60 border border-blue-200/80 rounded-xl p-3 sm:p-4 shadow-xs ${className}`}
      data-testid="cooking-timer"
    >
      {/* Header avec informations */}
      <div className="flex justify-between items-center mb-3 pb-2 border-b border-blue-200/60">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 bg-blue-600 rounded-lg text-white">
            <Timer aria-hidden="true" className="w-4 h-4" />
          </div>
          <div className="truncate">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
              Minuterie - {cookingType}
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              {weight}kg • {getTextCookingDuration(durationMinutes)}
            </p>
          </div>
        </div>

        <Button
          className="text-xs p-1.5 bg-white hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200"
          data-testid="close-timer-button"
          onClick={handleClose}
          size="small"
          variant="secondary"
        >
          <X aria-hidden="true" className="w-4 h-4" />
          <span className="sr-only">✕</span>
        </Button>
      </div>

      {/* Affichage du temps principal */}
      <div className="text-center my-3 py-3 bg-white rounded-xl border border-slate-200/80 shadow-inner">
        <div
          className={`text-3xl sm:text-5xl font-mono font-bold ${timeColor} tracking-tight mb-1`}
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
          <div className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs sm:text-sm bg-emerald-50 px-2.5 py-0.5 rounded-full">
            <Flame aria-hidden="true" className="w-3.5 h-3.5" />
            <span>🔥 Cuisson terminée !</span>
          </div>
        ) : (
          <div className="text-slate-600 text-xs font-medium">
            {status === "running" && (
              <span className="inline-flex items-center gap-1 text-blue-600">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                En cours...
              </span>
            )}
            {status === "paused" && "En pause"}
            {status === "idle" && "Prêt à démarrer"}
          </div>
        )}
      </div>

      {/* Bouton d'arrêt d'alarme */}
      {status === "completed" && (
        <div className="mb-3 text-center">
          <Button
            className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl shadow-xs inline-flex items-center gap-1.5 text-xs sm:text-sm"
            data-testid="stop-alarm-button"
            onClick={handleStopAlarm}
            size="small"
          >
            <BellOff aria-hidden="true" className="w-4 h-4" />
            <span>🔇 Arrêter l'alarme</span>
          </Button>
        </div>
      )}

      {/* Contrôles compacts */}
      <div className="space-y-2">
        <div className="flex gap-2 justify-center">
          {canStart && (
            <Button
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1"
              data-testid="timer-start-button"
              onClick={handleStart}
              size="small"
            >
              <Play aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
              <span>Démarrer</span>
            </Button>
          )}

          {canPause && (
            <Button
              className="bg-amber-500 hover:bg-amber-400 text-white px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1"
              data-testid="timer-pause-button"
              onClick={handlePause}
              size="small"
            >
              <Pause aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </Button>
          )}

          {canResume && (
            <Button
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1"
              data-testid="timer-resume-button"
              onClick={handleResume}
              size="small"
            >
              <Play aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
              <span>Reprendre</span>
            </Button>
          )}

          {canStop && (
            <Button
              className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1"
              data-testid="timer-stop-button"
              onClick={handleStop}
              size="small"
            >
              <Square aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
              <span>Arrêter</span>
            </Button>
          )}
        </div>

        {canReset && (
          <div className="flex justify-center">
            <Button
              className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 text-xs rounded-lg font-medium inline-flex items-center gap-1"
              data-testid="timer-reset-button"
              onClick={handleReset}
              size="small"
              variant="secondary"
            >
              <RotateCcw aria-hidden="true" className="w-3 h-3" />
              <span>Remettre à zéro</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
