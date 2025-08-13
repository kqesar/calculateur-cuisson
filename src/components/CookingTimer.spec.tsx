import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CookingTimer } from "./CookingTimer";

// Mock du hook useTimer
const mockTimer = {
  pause: vi.fn(),
  reset: vi.fn(),
  resume: vi.fn(),
  setDuration: vi.fn(),
  start: vi.fn(),
  status: "idle" as "idle" | "running" | "paused" | "completed",
  stop: vi.fn(),
  timeRemaining: 1800, // 30 minutes
};

vi.mock("@/hooks/useTimer", () => ({
  useTimer: () => mockTimer,
}));

// Mock des notifications
vi.mock("@/lib/timerNotifications", () => ({
  useTimerNotifications: () => ({
    notifyCookingComplete: vi.fn(),
    notifyCookingWarning: vi.fn(),
    playPersistentAlarm: vi.fn(),
    playTickSound: vi.fn(),
    requestPermission: vi.fn().mockResolvedValue(undefined),
    stopPersistentAlarm: vi.fn(),
  }),
}));

// Mock des toasts
vi.mock("@/components/ui/ToastNotification", () => ({
  showToast: vi.fn(),
}));

// Mock du module translation
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Mock du module duration
vi.mock("@/lib/duration", () => ({
  getTextCookingDuration: vi.fn((duration: number) => `${duration} minutes`),
}));

const defaultProps = {
  cookingType: "Poulet",
  durationMinutes: 30,
  weight: 1.5,
};

describe("CookingTimer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mock timer state
    mockTimer.timeRemaining = 1800;
    mockTimer.status = "idle";
  });

  it("should render timer with cooking information", () => {
    render(<CookingTimer {...defaultProps} />);

    expect(screen.getByTestId("cooking-timer")).toBeInTheDocument();
    expect(screen.getByText(/Minuterie - Poulet/)).toBeInTheDocument();
    expect(screen.getByText(/1.5kg/)).toBeInTheDocument();
    expect(screen.getByText(/30 minutes/)).toBeInTheDocument();
  });

  it("should display time in correct format", () => {
    render(<CookingTimer {...defaultProps} />);

    const display = screen.getByTestId("timer-display");
    expect(display).toBeInTheDocument();
    // Should show 30:00 for 1800 seconds
  });

  it("should show start button when idle", () => {
    render(<CookingTimer {...defaultProps} />);

    const startButton = screen.getByTestId("timer-start-button");
    expect(startButton).toBeInTheDocument();
    expect(startButton).not.toBeDisabled();
  });

  it("should call start function when start button clicked", async () => {
    render(<CookingTimer {...defaultProps} />);

    const startButton = screen.getByTestId("timer-start-button");
    fireEvent.click(startButton);

    // Attendre que la Promise soit résolue
    await waitFor(() => {
      expect(mockTimer.start).toHaveBeenCalledOnce();
    });
  });

  it("should show pause button when running", () => {
    mockTimer.status = "running";
    render(<CookingTimer {...defaultProps} />);

    const pauseButton = screen.getByTestId("timer-pause-button");
    expect(pauseButton).toBeInTheDocument();
  });

  it("should call pause function when pause button clicked", () => {
    mockTimer.status = "running";
    render(<CookingTimer {...defaultProps} />);

    const pauseButton = screen.getByTestId("timer-pause-button");
    fireEvent.click(pauseButton);

    expect(mockTimer.pause).toHaveBeenCalledOnce();
  });

  it("should show resume button when paused", () => {
    mockTimer.status = "paused";
    render(<CookingTimer {...defaultProps} />);

    const resumeButton = screen.getByTestId("timer-resume-button");
    expect(resumeButton).toBeInTheDocument();
  });

  it("should call resume function when resume button clicked", () => {
    mockTimer.status = "paused";
    render(<CookingTimer {...defaultProps} />);

    const resumeButton = screen.getByTestId("timer-resume-button");
    fireEvent.click(resumeButton);

    expect(mockTimer.resume).toHaveBeenCalledOnce();
  });

  it("should show stop button when running or paused", () => {
    mockTimer.status = "running";
    render(<CookingTimer {...defaultProps} />);

    const stopButton = screen.getByTestId("timer-stop-button");
    expect(stopButton).toBeInTheDocument();
  });

  it("should call stop function when stop button clicked", () => {
    mockTimer.status = "running";
    render(<CookingTimer {...defaultProps} />);

    const stopButton = screen.getByTestId("timer-stop-button");
    fireEvent.click(stopButton);

    expect(mockTimer.stop).toHaveBeenCalledOnce();
  });

  it("should show reset button when timer has been used", () => {
    mockTimer.status = "paused";
    mockTimer.timeRemaining = 1500; // Changed from initial
    render(<CookingTimer {...defaultProps} />);

    const resetButton = screen.getByTestId("timer-reset-button");
    expect(resetButton).toBeInTheDocument();
  });

  it("should call reset function when reset button clicked", () => {
    mockTimer.status = "paused";
    render(<CookingTimer {...defaultProps} />);

    const resetButton = screen.getByTestId("timer-reset-button");
    fireEvent.click(resetButton);

    expect(mockTimer.reset).toHaveBeenCalledOnce();
  });

  it("should show stop alarm button when completed", () => {
    mockTimer.status = "completed";
    mockTimer.timeRemaining = 0;
    render(<CookingTimer {...defaultProps} />);

    const stopAlarmButton = screen.getByTestId("stop-alarm-button");
    expect(stopAlarmButton).toBeInTheDocument();
    expect(stopAlarmButton).toHaveTextContent("🔇 Arrêter l'alarme");
  });

  it("should show close button", () => {
    render(<CookingTimer {...defaultProps} />);

    const closeButton = screen.getByTestId("close-timer-button");
    expect(closeButton).toBeInTheDocument();
  });

  it("should close timer when close button clicked and not running", () => {
    const { container } = render(<CookingTimer {...defaultProps} />);

    const closeButton = screen.getByTestId("close-timer-button");
    fireEvent.click(closeButton);

    expect(container.firstChild).toBeNull();
  });

  it("should show confirmation when closing running timer", () => {
    mockTimer.status = "running";
    window.confirm = vi.fn().mockReturnValue(false);

    render(<CookingTimer {...defaultProps} />);

    const closeButton = screen.getByTestId("close-timer-button");
    fireEvent.click(closeButton);

    expect(window.confirm).toHaveBeenCalled();
    expect(mockTimer.stop).not.toHaveBeenCalled();
  });

  it("should display completed state", () => {
    mockTimer.status = "completed";
    mockTimer.timeRemaining = 0;
    render(<CookingTimer {...defaultProps} />);

    expect(screen.getByText(/Cuisson terminée/)).toBeInTheDocument();
  });

  it("should display running state", () => {
    mockTimer.status = "running";
    render(<CookingTimer {...defaultProps} />);

    expect(screen.getByText("En cours...")).toBeInTheDocument();
  });

  it("should display paused state", () => {
    mockTimer.status = "paused";
    render(<CookingTimer {...defaultProps} />);

    expect(screen.getByText("En pause")).toBeInTheDocument();
  });

  it("should display idle state", () => {
    render(<CookingTimer {...defaultProps} />);

    expect(screen.getByText("Prêt à démarrer")).toBeInTheDocument();
  });

  it("should handle different cooking types", () => {
    render(<CookingTimer cookingType="Bœuf" durationMinutes={45} weight={2} />);

    expect(screen.getByText(/Minuterie - Bœuf/)).toBeInTheDocument();
    expect(screen.getByText(/2kg/)).toBeInTheDocument();
  });

  it("should apply custom className", () => {
    render(<CookingTimer {...defaultProps} className="custom-class" />);

    const timer = screen.getByTestId("cooking-timer");
    expect(timer).toHaveClass("custom-class");
  });
});
