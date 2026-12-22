import { useRef, useEffect } from "react";

const IconSend = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" />
  </svg>
);
const IconStop = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <rect x="3" y="3" width="18" height="18" rx="2" />
  </svg>
);

/**
 * Chat input with multiline support.
 * Props:
 *   value       - string
 *   onChange    - (val) => void
 *   onSend      - () => void
 *   onCancel    - () => void (stops in-progress request)
 *   isLoading   - bool
 *   placeholder - string
 */
export default function AIChatInput({ value, onChange, onSend, onCancel, isLoading, placeholder }) {
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) onSend();
    }
  };

  const canSend = !isLoading && value.trim().length > 0;

  return (
    <div className="ai-chat-input-wrap">
      <div className="ai-input-container">
        <textarea
          ref={textareaRef}
          className="ai-chat-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Ask CodeSinc AI anything about your code…"}
          disabled={false} // Allow typing even during loading so user can queue next
          rows={1}
          spellCheck={false}
          aria-label="AI prompt input"
        />
        <div className="ai-input-actions">
          {isLoading ? (
            <button
              className="ai-send-btn ai-cancel-btn"
              onClick={onCancel}
              title="Cancel request"
              aria-label="Cancel AI request"
            >
              <IconStop />
            </button>
          ) : (
            <button
              className="ai-send-btn"
              onClick={onSend}
              disabled={!canSend}
              title="Send (Enter)"
              aria-label="Send message"
            >
              <IconSend />
            </button>
          )}
        </div>
      </div>
      <p className="ai-input-hint">
        <kbd className="ai-kbd">Enter</kbd> to send · <kbd className="ai-kbd">Shift+Enter</kbd> for new line
      </p>
    </div>
  );
}
