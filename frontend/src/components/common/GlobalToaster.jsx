import { Toaster } from "react-hot-toast";

export default function GlobalToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: "#202b26",
          color: "#f8faf7",
          border: "1px solid #34463d",
          borderRadius: "12px",
          fontSize: "13px",
        },
      }}
    />
  );
}
