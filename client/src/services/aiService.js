import axios from "axios";

const getBackendUrl = () => {
  const configured = import.meta.env.VITE_SERVER_URL;
  if (configured) return configured;
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  return isLocal ? "http://localhost:5001" : "https://collab-code-editor-mvie.onrender.com";
};

const BACKEND_URL = getBackendUrl();

/**
 * Send a request to the AI assistant backend.
 * @param {Object} params
 * @param {string} params.action       - explain | debug | generate | review | refactor | chat
 * @param {string} [params.prompt]     - User prompt (required for generate/chat)
 * @param {string} [params.code]       - Full editor code
 * @param {string} [params.language]   - Programming language
 * @param {string} [params.selectedCode] - Selected code (overrides full code for context)
 * @param {string} [params.executionError] - Stderr/compile error from Judge0
 * @param {Array}  [params.chatHistory]   - [{role, content}] conversation history
 * @param {AbortSignal} [params.signal]   - AbortController signal for cancellation
 */
export async function callAIAssistant({
  action,
  prompt = "",
  code = "",
  language = "javascript",
  selectedCode = "",
  executionError = "",
  chatHistory = [],
  signal,
}) {
  const response = await axios.post(
    `${BACKEND_URL}/api/ai/assistant`,
    { action, prompt, code, language, selectedCode, executionError, chatHistory },
    {
      signal,
      timeout: 120000,
    }
  );
  return response.data;
}
