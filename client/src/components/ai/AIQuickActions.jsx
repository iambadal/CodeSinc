/**
 * Quick action cards for the AI Assistant panel.
 * Props:
 *   onAction    - (actionKey) => void
 *   isLoading   - disables buttons during AI request
 */

const ACTIONS = [
  {
    key: "explain",
    label: "Explain Code",
    description: "Understand what the code does",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
    color: "var(--info)",
    colorMuted: "rgba(56,189,248,0.1)",
  },
  {
    key: "debug",
    label: "Debug Code",
    description: "Find and fix errors",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 6l4-4 4 4" />
        <path d="M12 2v10.3" />
        <path d="M4.3 10.3A8 8 0 1 0 19.7 10.3" />
      </svg>
    ),
    color: "var(--danger)",
    colorMuted: "rgba(244,63,94,0.1)",
  },
  {
    key: "generate",
    label: "Generate Code",
    description: "Describe what to build",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    color: "var(--brand)",
    colorMuted: "rgba(99,102,241,0.1)",
  },
  {
    key: "review",
    label: "Review Code",
    description: "Audit quality and security",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    color: "var(--success)",
    colorMuted: "rgba(34,197,94,0.1)",
  },
  {
    key: "refactor",
    label: "Refactor Code",
    description: "Improve structure and style",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
    color: "var(--warning)",
    colorMuted: "rgba(245,158,11,0.1)",
  },
];

export default function AIQuickActions({ onAction, isLoading }) {
  return (
    <div className="ai-quick-actions">
      <p className="ai-quick-actions-label">Quick Actions</p>
      <div className="ai-actions-grid">
        {ACTIONS.map((action) => (
          <button
            key={action.key}
            className="ai-action-card"
            onClick={() => onAction(action.key)}
            disabled={isLoading}
            title={action.description}
            style={{ "--action-color": action.color, "--action-color-muted": action.colorMuted }}
          >
            <span className="ai-action-icon">{action.icon}</span>
            <span className="ai-action-label">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
