import { render, screen } from "@testing-library/react";
import { showToast, ToastNotification } from "./ToastNotification";
import { toast } from "react-toastify";
import { vi } from "vitest";
import "@testing-library/jest-dom";

vi.mock("react-toastify", () => ({
  toast: vi.fn(),
  ToastContainer: () => <div>Mocked ToastContainer</div>,
}));

describe("ToastNotification Component", () => {
  it("renders the ToastContainer", () => {
    render(<ToastNotification />);
    expect(screen.getByText("Mocked ToastContainer")).toBeInTheDocument();
  });

  it("shows success toast with correct message", () => {
    showToast("Success message", "success");
    expect(toast).toHaveBeenCalledWith("Success message", { type: "success" });
  });

  it("shows error toast with correct message", () => {
    showToast("Error message", "error");
    expect(toast).toHaveBeenCalledWith("Error message", { type: "error" });
  });
});
