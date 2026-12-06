import type { ReactNode } from "react";

interface EmptyStateProps {
  children: ReactNode;
  action?: { label: string; onClick: () => void };
}

export default function EmptyState({ children, action }: EmptyStateProps) {
  return (
    <div className="py-12 text-center text-body-large text-on-surface-variant">
      {action ? <p>{children}</p> : children}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="btn-primary mx-auto mt-4"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
