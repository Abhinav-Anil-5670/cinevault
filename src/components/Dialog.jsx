import { useLayoutEffect, useRef } from "react";
import Icon from "./Icon";

export default function Dialog({ label, onDismiss, children, className = "" }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onKeyDown={(event) => {
        // A populated search input otherwise consumes the first Escape in Chrome.
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          onDismiss();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <div>
        <div className="dialog-header">
          <h2 className="eyebrow">{label}</h2>
          <button
            aria-label={`Close ${label.toLowerCase()}`}
            className="icon-button"
            onClick={onDismiss}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
