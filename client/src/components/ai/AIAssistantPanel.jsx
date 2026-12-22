import { useState, useRef, useCallback, useEffect } from "react";
import { callAIAssistant } from "../../services/aiService";
import AIChatMessage from "./AIChatMessage";
import AIQuickActions from "./AIQuickActions";
import AIChatInput from "./AIChatInput";
import "./AIAssistant.css";

/* ── SVG Icons ────────────────────────────────────────────── */
const IconSparkle = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6z" />
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const IconCode = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const ACTION_PROMPTS = {
  explain: "Explain this code",
  debug: "Debug this code and identify any issues",
  generate: "", // user provides prompt
  review: "Review this code for quality, bugs, performance, and security",
  refactor: "Refactor this code to improve readability and maintainability",
};

const MAX_HISTORY = 20; // Max conversation turns kept

/**
 * Main AI Assistant Panel.
 *
 * Props:
 *   isOpen        - bool
 *   onClose       - () => void
 *   username      - current editor user's display name
 *   editorRef     - Monaco editor ref
 *   language      - current language string
 *   getEditorCode - () => string  (called only on demand)
 *   getSelection  - () => { code: string, hasSelection: bool }
 *   output        - current Judge0 output object (for debug context)
 */
export default function AIAssistantPanel({
  isOpen,
  onClose,
  username,
  editorRef,
  language,
  getEditorCode,
  getSelection,
  output,
}) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const abortControllerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const chatHistoryRef = useRef([]); // Tracks history for API (role + content)

  // Auto-scroll on new message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  /* ── Context helpers ──────────────────────────────────────── */
  const getContext = useCallback(() => {
    const { code: selectedCode, hasSelection } = getSelection?.() ?? { code: "", hasSelection: false };
    const fullCode = getEditorCode?.() ?? "";
    const executionError = [
      output?.stderr,
      output?.compile_output,
    ].filter(Boolean).join("\n").trim();

    return { selectedCode, hasSelection, fullCode, executionError };
  }, [getSelection, getEditorCode, output]);

  /* ── Send AI request ─────────────────────────────────────── */
  const sendRequest = useCallback(async ({ action, userPrompt }) => {
    if (isLoading) return;

    const { selectedCode, hasSelection, fullCode, executionError } = getContext();
    const code = hasSelection ? selectedCode : fullCode;

    // Build user message text for display
    const ACTION_DISPLAY = {
      explain: `Explain ${hasSelection ? "selected" : "editor"} code`,
      debug: `Debug ${hasSelection ? "selected" : "editor"} code${executionError ? " (with execution error)" : ""}`,
      generate: userPrompt,
      review: `Review ${hasSelection ? "selected" : "editor"} code`,
      refactor: `Refactor ${hasSelection ? "selected" : "editor"} code`,
      chat: userPrompt,
    };

    const displayText = ACTION_DISPLAY[action] || userPrompt;

    // Add user message to UI
    const userMsg = { role: "user", content: displayText, action, username };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);
    setPendingAction(action);

    // Update API chat history
    chatHistoryRef.current = [
      ...chatHistoryRef.current,
      { role: "user", content: displayText },
    ].slice(-MAX_HISTORY);

    // Abort controller for cancellation
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await callAIAssistant({
        action,
        prompt: userPrompt || ACTION_PROMPTS[action] || "",
        code: fullCode,
        language,
        selectedCode: hasSelection ? selectedCode : "",
        executionError,
        chatHistory: chatHistoryRef.current.slice(0, -1), // history before this msg
        signal: controller.signal,
      });

      const aiMsg = { role: "assistant", content: result.response, action };
      setMessages((prev) => [...prev, aiMsg]);

      // Update history
      chatHistoryRef.current = [
        ...chatHistoryRef.current,
        { role: "model", content: result.response },
      ].slice(-MAX_HISTORY);

    } catch (err) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        // User cancelled — remove pending user message
        setMessages((prev) => prev.slice(0, -1));
        chatHistoryRef.current = chatHistoryRef.current.slice(0, -1);
      } else {
        const errorText =
          err.response?.data?.error ||
          (["ECONNABORTED", "ETIMEDOUT"].includes(err.code)
            ? "Request timed out after two minutes. Please try again."
            : err.message) ||
          "Something went wrong. Please try again.";

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: errorText, error: true, action },
        ]);
      }
    } finally {
      setIsLoading(false);
      setPendingAction(null);
      abortControllerRef.current = null;
    }
  }, [isLoading, getContext, language]);

  /* ── Quick action handler ─────────────────────────────────── */
  const handleQuickAction = useCallback((actionKey) => {
    if (actionKey === "generate") {
      // For generate, focus the input
      setInputValue(""); // clear if any
      // Set a placeholder hint
      document.querySelector(".ai-chat-textarea")?.focus();
      return;
    }
    sendRequest({ action: actionKey, userPrompt: ACTION_PROMPTS[actionKey] });
  }, [sendRequest]);

  /* ── Chat send handler ────────────────────────────────────── */
  const handleSend = useCallback(() => {
    if (!inputValue.trim() || isLoading) return;
    sendRequest({ action: "chat", userPrompt: inputValue.trim() });
  }, [inputValue, isLoading, sendRequest]);

  /* ── Cancel handler ───────────────────────────────────────── */
  const handleCancel = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  /* ── New conversation ─────────────────────────────────────── */
  const handleNewConversation = useCallback(() => {
    if (isLoading) handleCancel();
    setMessages([]);
    setInputValue("");
    chatHistoryRef.current = [];
  }, [isLoading, handleCancel]);

  /* ── Context indicator ────────────────────────────────────── */
  const renderContextIndicator = () => {
    const { selectedCode, hasSelection, fullCode, executionError } = getContext();
    const codeLength = hasSelection ? selectedCode.length : fullCode.length;
    const contextSource = hasSelection ? "Selection" : "Full Editor";

    return (
      <div className="ai-context-bar">
        <div className="ai-context-items">
          <span className="ai-context-chip ai-context-lang">
            <IconCode />
            {language}
          </span>
          <span className="ai-context-chip ai-context-code">
            {contextSource} · {codeLength > 0 ? `${codeLength} chars` : "empty"}
          </span>
          {executionError && (
            <span className="ai-context-chip ai-context-error">
              ⚠ Execution error attached
            </span>
          )}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  const hasMessages = messages.length > 0;
  const { hasSelection } = getSelection?.() ?? { hasSelection: false };

  return (
    <div className="ai-panel" role="complementary" aria-label="AI Assistant">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="ai-panel-header">
        <div className="ai-panel-title">
          <div className="ai-panel-icon">
            <IconSparkle />
          </div>
          <div className="ai-panel-title-text">
            <span className="ai-panel-name">CodeSinc AI</span>
            <span className="ai-panel-badge">Gemini</span>
          </div>
        </div>
        <div className="ai-panel-controls">
          <button
            className="ai-icon-btn"
            onClick={handleNewConversation}
            title="New conversation"
            aria-label="Start new conversation"
          >
            <IconPlus />
          </button>
          <button
            className="ai-icon-btn"
            onClick={onClose}
            title="Close AI Assistant"
            aria-label="Close AI Assistant panel"
          >
            <IconX />
          </button>
        </div>
      </div>

      {/* ── Context indicator ──────────────────────────────────── */}
      {renderContextIndicator()}

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="ai-panel-body">
        {!hasMessages ? (
          /* Empty state with quick actions */
          <div className="ai-empty-state">
            <div className="ai-empty-icon">
              <IconSparkle />
            </div>
            <h3 className="ai-empty-title">CodeSinc AI</h3>
            <p className="ai-empty-desc">
              Your Gemini-powered coding assistant. Select code or use the full editor context.
            </p>
            <AIQuickActions onAction={handleQuickAction} isLoading={isLoading} />
          </div>
        ) : (
          /* Conversation */
          <div className="ai-conversation">
            {messages.map((msg, idx) => (
              <AIChatMessage
                key={idx}
                message={msg}
                editorRef={editorRef}
                hasSelection={hasSelection}
                onRetry={
                  msg.error
                    ? () => {
                        // Find the user message before this error
                        const userMsg = messages[idx - 1];
                        if (userMsg) {
                          setMessages((prev) => prev.slice(0, idx));
                          chatHistoryRef.current = chatHistoryRef.current.slice(0, -2);
                          sendRequest({ action: userMsg.action || "chat", userPrompt: userMsg.content });
                        }
                      }
                    : undefined
                }
              />
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="ai-message ai-message-assistant">
                <div className="ai-message-avatar ai-avatar-ai">
                  <IconSparkle />
                </div>
                <div className="ai-message-body">
                  {pendingAction && (
                    <div className="ai-action-badge">
                      <span>
                        {pendingAction === "explain" && "Explaining Code"}
                        {pendingAction === "debug" && "Debugging Code"}
                        {pendingAction === "generate" && "Generating Code"}
                        {pendingAction === "review" && "Reviewing Code"}
                        {pendingAction === "refactor" && "Refactoring Code"}
                        {pendingAction === "chat" && "Thinking"}
                      </span>
                    </div>
                  )}
                  <div className="ai-loading-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ── Quick actions (shown when has messages) ───────────── */}
      {hasMessages && !isLoading && (
        <div className="ai-panel-quick-bar">
          <AIQuickActions onAction={handleQuickAction} isLoading={isLoading} />
        </div>
      )}

      {/* ── Input ──────────────────────────────────────────────── */}
      <div className="ai-panel-footer">
        <AIChatInput
          value={inputValue}
          onChange={setInputValue}
          onSend={handleSend}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
