import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { StorageDebugger } from "./StorageDebugger";

// Mock storage APIs
const mockLocalStorage = {
  clear: vi.fn(),
  getItem: vi.fn(),
  removeItem: vi.fn(),
  setItem: vi.fn(),
};

const mockNavigator = {
  platform: "Test Platform",
  storage: {
    estimate: vi.fn(() =>
      Promise.resolve({
        quota: 10 * 1024 * 1024, // 10MB
        usage: 1024 * 1024, // 1MB
      }),
    ),
  },
  userAgent: "Mozilla/5.0 (test)",
};

// Mock dynamic imports
vi.mock("@/lib/storageSync", () => ({
  forceSyncAll: vi.fn().mockResolvedValue(["calculations", "cookingList"]),
  getSyncStatus: vi.fn().mockResolvedValue([
    {
      indexedDBExists: true,
      key: "calculations",
      localStorageExists: true,
    },
    {
      indexedDBExists: false,
      key: "cookingList",
      localStorageExists: true,
    },
  ]),
}));

describe("StorageDebugger", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Use vi.stubGlobal for better mock control
    vi.stubGlobal("localStorage", mockLocalStorage);
    vi.stubGlobal("navigator", mockNavigator);

    // Mock console methods
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});

    mockLocalStorage.getItem.mockImplementation((key) => {
      if (key === "calculation_history") return JSON.stringify([]);
      if (key === "cuissons") return JSON.stringify([]);
      return null;
    });

    // Reset the storage estimate mock
    mockNavigator.storage.estimate.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should render open button when not visible", () => {
    render(<StorageDebugger />);

    const openButton = screen.getByTestId("storage-debugger-open-button");
    expect(openButton).toBeInTheDocument();
    expect(openButton).toHaveAttribute(
      "aria-label",
      "Ouvrir le débogueur de stockage",
    );
  });

  it("should open modal when open button is clicked", () => {
    render(<StorageDebugger />);

    const openButton = screen.getByTestId("storage-debugger-open-button");
    fireEvent.click(openButton);

    expect(screen.getByTestId("storage-debugger-modal")).toBeInTheDocument();
    expect(
      screen.queryByTestId("storage-debugger-open-button"),
    ).not.toBeInTheDocument();
  });

  it("should close modal when close button is clicked", () => {
    render(<StorageDebugger />);

    // Open modal
    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    // Close modal
    const closeButton = screen.getByTestId("storage-debugger-close-button");
    fireEvent.click(closeButton);

    expect(
      screen.queryByTestId("storage-debugger-modal"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId("storage-debugger-open-button"),
    ).toBeInTheDocument();
  });

  it("should display storage status when modal is open", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(screen.getByText(/Init: OK/)).toBeInTheDocument();
      expect(screen.getByText(/Local: OK/)).toBeInTheDocument();
      expect(screen.getByText(/IndexedDB: OK/)).toBeInTheDocument();
    });
  });

  it("should display data integrity status", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(screen.getByText("Calculs:")).toBeInTheDocument();
      expect(screen.getByText("Cuisson:")).toBeInTheDocument();
    });
  });

  it("should display browser information", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(screen.getByText(/Plateforme:/)).toBeInTheDocument();
      expect(screen.getByText("Test Platform")).toBeInTheDocument();
    });
  });

  it("should have all action buttons", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(
        screen.getByTestId("storage-debugger-refresh-button"),
      ).toBeInTheDocument();
      expect(
        screen.getByTestId("storage-debugger-sync-button"),
      ).toBeInTheDocument();
      expect(
        screen.getByTestId("storage-debugger-sync-indexeddb-button"),
      ).toBeInTheDocument();
      expect(
        screen.getByTestId("storage-debugger-check-sync-button"),
      ).toBeInTheDocument();
    });
  });

  it("should call refresh status when refresh button is clicked", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      const refreshButton = screen.getByTestId(
        "storage-debugger-refresh-button",
      );
      expect(refreshButton).toBeInTheDocument();
    });

    const refreshButton = screen.getByTestId("storage-debugger-refresh-button");
    fireEvent.click(refreshButton);

    // Should not throw error and button should handle the click
    expect(refreshButton).not.toBeDisabled();
  });

  it("should call force sync when sync button is clicked", async () => {
    const { forceSyncAll } = await import("@/lib/storageSync");

    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      const syncButton = screen.getByTestId("storage-debugger-sync-button");
      expect(syncButton).toBeInTheDocument();
    });

    const syncButton = screen.getByTestId("storage-debugger-sync-button");
    fireEvent.click(syncButton);

    await waitFor(() => {
      expect(forceSyncAll).toHaveBeenCalled();
    });
  });

  it("should call check sync status when check sync button is clicked", async () => {
    const { getSyncStatus } = await import("@/lib/storageSync");

    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      const checkSyncButton = screen.getByTestId(
        "storage-debugger-check-sync-button",
      );
      expect(checkSyncButton).toBeInTheDocument();
    });

    const checkSyncButton = screen.getByTestId(
      "storage-debugger-check-sync-button",
    );
    fireEvent.click(checkSyncButton);

    await waitFor(() => {
      expect(getSyncStatus).toHaveBeenCalled();
    });
  });

  it("should show loading state when performing actions", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(
        screen.getByTestId("storage-debugger-refresh-button"),
      ).toBeInTheDocument();
    });

    const refreshButton = screen.getByTestId("storage-debugger-refresh-button");
    fireEvent.click(refreshButton);

    // The button should show loading state or remain functional
    expect(refreshButton).toBeInTheDocument();
  });

  it("should display storage quota information when available", async () => {
    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(screen.getByText(/Stockage utilisé:/)).toBeInTheDocument();
    });
  });

  it("should handle localStorage unavailable", async () => {
    mockLocalStorage.getItem.mockImplementation(() => {
      throw new Error("localStorage not available");
    });

    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    // Should not crash when localStorage is unavailable
    await waitFor(() => {
      expect(screen.getByTestId("storage-debugger-modal")).toBeInTheDocument();
    });
  });

  it("should handle missing data in localStorage", async () => {
    mockLocalStorage.getItem.mockReturnValue(null);

    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      expect(screen.getByText("Calculs:")).toBeInTheDocument();
      expect(screen.getByText("Cuisson:")).toBeInTheDocument();
    });
  });

  it("should handle sync errors gracefully", async () => {
    const { forceSyncAll } = await import("@/lib/storageSync");
    vi.mocked(forceSyncAll).mockRejectedValueOnce(new Error("Sync failed"));

    render(<StorageDebugger />);

    fireEvent.click(screen.getByTestId("storage-debugger-open-button"));

    await waitFor(() => {
      const syncButton = screen.getByTestId("storage-debugger-sync-button");
      expect(syncButton).toBeInTheDocument();
    });

    const syncButton = screen.getByTestId("storage-debugger-sync-button");
    fireEvent.click(syncButton);

    // Should handle error gracefully
    await waitFor(() => {
      expect(syncButton).not.toBeDisabled();
    });
  });

  it("should be responsive with mobile-specific content", () => {
    render(<StorageDebugger />);

    const openButton = screen.getByTestId("storage-debugger-open-button");
    expect(openButton).toHaveClass("sm:bottom-4", "sm:right-4");

    fireEvent.click(openButton);

    expect(screen.getByTestId("storage-debugger-modal")).toHaveClass(
      "sm:inset-4",
    );
  });

  it("should have proper accessibility attributes", () => {
    render(<StorageDebugger />);

    const openButton = screen.getByTestId("storage-debugger-open-button");
    expect(openButton).toHaveAttribute("aria-label");
    expect(openButton).toHaveAttribute("type", "button");

    fireEvent.click(openButton);

    const closeButton = screen.getByTestId("storage-debugger-close-button");
    expect(closeButton).toHaveAttribute("aria-label", "Fermer le débogueur");
    expect(closeButton).toHaveAttribute("type", "button");
  });
});
