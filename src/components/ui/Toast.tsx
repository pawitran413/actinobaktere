import { useUI } from "../../context/uiContext";

export function Toast() {
  const { toastState } = useUI();
  if (!toastState) return null;
  return (
    <div
      className="toast"
      role="status"
      style={{ background: toastState.ok ? "#3d7a4f" : "#a63d2c" }}
    >
      {toastState.msg}
    </div>
  );
}
