const { callGemini } = require("../services/geminiService");

const SUPPORTED_ACTIONS = ["explain", "debug", "generate", "review", "refactor", "chat"];
const MAX_CODE_LENGTH = 50000; // 50KB limit
const MAX_PROMPT_LENGTH = 2000;

async function handleAIAssistant(req, res) {
  try {
    const {
      action,
      prompt = "",
      code = "",
      language = "javascript",
      selectedCode = "",
      executionError = "",
      chatHistory = [],
    } = req.body;

    // ── Validation ─────────────────────────────────────────
    if (!action || !SUPPORTED_ACTIONS.includes(action)) {
      return res.status(400).json({
        error: `Invalid action. Supported: ${SUPPORTED_ACTIONS.join(", ")}`,
      });
    }

    // Generate/chat require a prompt
    if ((action === "generate" || action === "chat") && !prompt?.trim()) {
      return res.status(400).json({ error: "A prompt is required for this action." });
    }

    // Explain/debug/review/refactor need code
    if (["explain", "debug", "review", "refactor"].includes(action)) {
      const targetCode = selectedCode || code;
      if (!targetCode?.trim()) {
        return res.status(400).json({ error: "No code provided. Write or select code in the editor first." });
      }
    }

    // Size limits
    const totalCode = (code || "") + (selectedCode || "");
    if (totalCode.length > MAX_CODE_LENGTH) {
      return res.status(400).json({ error: "Code exceeds maximum allowed size (50KB). Please select a smaller portion." });
    }

    if (prompt.length > MAX_PROMPT_LENGTH) {
      return res.status(400).json({ error: "Prompt is too long. Keep it under 2000 characters." });
    }

    // Validate chatHistory structure
    if (!Array.isArray(chatHistory)) {
      return res.status(400).json({ error: "Invalid chat history format." });
    }

    // ── Call Gemini ────────────────────────────────────────
    const aiResponse = await callGemini({
      action,
      prompt: prompt.trim(),
      code: (code || "").slice(0, MAX_CODE_LENGTH),
      language: language || "javascript",
      selectedCode: (selectedCode || "").slice(0, MAX_CODE_LENGTH),
      executionError: (executionError || "").slice(0, 5000),
      chatHistory,
    });

    return res.json({ response: aiResponse, action });
  } catch (err) {
    console.error("[AI Controller] Error:", err.message);

    // Handle Gemini-specific errors without leaking internals
    if (err.message?.includes("API_KEY_INVALID") || err.message?.includes("not configured")) {
      return res.status(503).json({ error: "AI service is not configured. Please contact the administrator." });
    }

    if (err.message?.includes("RESOURCE_EXHAUSTED") || err.message?.includes("quota")) {
      return res.status(429).json({ error: "AI quota exceeded. Please try again later." });
    }

    if (err.message?.includes("SAFETY")) {
      return res.status(400).json({ error: "Request was blocked by safety filters. Please modify your code or prompt." });
    }

    return res.status(500).json({ error: "AI service temporarily unavailable. Please try again." });
  }
}

module.exports = { handleAIAssistant };
