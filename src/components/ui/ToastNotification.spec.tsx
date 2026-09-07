import { render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { vi } from "vitest";
import { showToast, ToastNotification } from "./ToastNotification";
import "@testing-library/jest-dom/vitest";

vi.mock("sonner", () => ({
  Toaster: () => <div data-testid="sonner-toaster">Mocked Toaster</div>,
  toast: Object.assign(vi.fn(), {
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
  }),
}));

describe("ToastNotification Component", () => {
  it("renders the Toaster", () => {
    render(<ToastNotification />);
    expect(screen.getByTestId("sonner-toaster")).toBeInTheDocument();
  });

  it("shows success toast with correct message", () => {
    showToast("Success message", "success");
    expect(toast.success).toHaveBeenCalledWith("Success message");
  });

  it("shows error toast with correct message", () => {
    showToast("Error message", "error");
    expect(toast.error).toHaveBeenCalledWith("Error message");
  });
});
