import { Toaster, toast } from "sonner";

export const showToast = (
  message: string,
  type: "success" | "error" | "info" | "warning" = "info",
) => {
  switch (type) {
    case "success":
      toast.success(message);
      break;
    case "error":
      toast.error(message);
      break;
    case "warning":
      toast.warning(message);
      break;
    default:
      toast(message);
      break;
  }
};

export const ToastNotification = () => (
  <Toaster position="bottom-right" richColors theme="system" />
);
