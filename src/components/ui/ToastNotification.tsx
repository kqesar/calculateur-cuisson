import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const showToast = (message: string, type: "success" | "error") => {
  toast(message, { type });
};

export const ToastNotification = () => (
  <ToastContainer
    autoClose={3000}
    closeOnClick
    draggable
    hideProgressBar={false}
    newestOnTop={false}
    pauseOnFocusLoss
    pauseOnHover
    position="top-right"
    rtl={false}
    theme="dark"
  />
);
