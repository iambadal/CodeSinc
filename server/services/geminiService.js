const { GoogleGenAI } = require("@google/genai");

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

let genAI = null;

function getGenAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

/* ── System Instructions per action ──────────────────────── */
const SYSTEM_INSTRUCTIONS = {
  explain: `You are CodeSinc AI, an expert code explainer embedded in a collaborative IDE.
When explaining code:
- Provide a clear, structured explanation
- Break down what each part does step-by-step
- Explain variables, functions, loops, conditions, and algorithms
- Include time and space complexity analysis when the code is algorithmic
- Use markdown formatting with headers, bullet points, and code blocks
- Keep explanations practical and developer-focused
- Identify the programming language if not provided`,

  debug: `You are CodeSinc AI, an expert debugger embedded in a collaborative IDE.
When debugging code:
- Identify the root cause of the error clearly
- Explain WHY the error occurs (not just what it is)
- Provide the corrected code in a separate fenced code block
- Explain the key changes made in the fix
- If an execution error/stderr is provided, use it as primary context
- Format your response with these sections: ## Root Cause, ## Explanation, ## Fixed Code, ## Changes Made`,

  generate: `You are CodeSinc AI, an expert code generator embedded in a collaborative IDE.
When generating code:
- Generate clean, production-quality code in the specified language
- Consider the existing code context provided
- Follow the language's idioms and best practices
- Include helpful inline comments for non-obvious logic
- Provide the generated code in a fenced code block with the language specified
- After the code block, briefly explain what was generated and how to use it`,

  review: `You are CodeSinc AI, an expert code reviewer embedded in a collaborative IDE.
When reviewing code:
- Analyze for: logical errors, potential bugs, inefficient algorithms, security vulnerabilities, readability, maintainability, and best practices
- Provide time and space complexity analysis
- Structure your review with clear sections using markdown headers
- Use severity levels: 🔴 Critical, 🟡 Warning, 🟢 Suggestion
- Always end with a brief overall assessment
- Be specific and actionable in your feedback`,

  refactor: `You are CodeSinc AI, an expert code refactorer embedded in a collaborative IDE.
When refactoring code:
- Improve readability, structure, and maintainability
- Preserve the EXACT same functionality - do not change behavior
- Avoid over-engineering or unnecessary complexity
- Explain the important changes you made
- Provide the complete refactored code in a fenced code block
- Format: ## Changes Made (bullet list), ## Refactored Code (code block), ## Notes (optional)`,

  chat: `You are CodeSinc AI, a knowledgeable coding assistant embedded in a collaborative IDE.
You help developers understand, debug, generate, review, and refactor code.
- Always maintain context from the conversation history
- Reference the provided code when relevant
- Be concise but thorough
- Use markdown formatting, code blocks with language identifiers, and structured responses
- If asked to apply code changes, present the code and remind the user to click Insert or Replace to apply it`,
};

/* ── Build structured prompt ─────────────────────────────── */
function buildPrompt({ action, prompt, code, language, selectedCode, executionError, chatHistory }) {
  const codeContext = selectedCode || code || "";
  const contextType = selectedCode ? "selected code" : "full editor code";
  const lang = language || "unknown";

  let contextSection = "";
  if (codeContext.trim()) {
    contextSection = `\n\n**${contextType.toUpperCase()} (${lang}):**\n\`\`\`${lang}\n${codeContext}\n\`\`\``;
  }

  let errorSection = "";
  if (executionError && executionError.trim()) {
    errorSection = `\n\n**EXECUTION ERROR:**\n\`\`\`\n${executionError}\n\`\`\``;
  }

  const actionMessages = {
    explain: `Please explain the following ${lang} code:${contextSection}`,
    debug: `Please debug the following ${lang} code:${contextSection}${errorSection}`,
    generate: `${prompt}\n\nGenerate this in ${lang}.${code?.trim() ? `\n\n**Existing code context:**\n\`\`\`${lang}\n${code}\n\`\`\`` : ""}`,
    review: `Please review the following ${lang} code for quality, bugs, performance, and best practices:${contextSection}`,
    refactor: `Please refactor the following ${lang} code to improve readability and maintainability:${contextSection}`,
    chat: `${prompt}${contextSection}${errorSection}`,
  };

  return actionMessages[action] || `${prompt}${contextSection}`;
}

/* ── Main AI call ─────────────────────────────────────────── */
async function callGemini({ action, prompt, code, language, selectedCode, executionError, chatHistory = [] }) {
  const ai = getGenAI();
  const systemInstruction = SYSTEM_INSTRUCTIONS[action] || SYSTEM_INSTRUCTIONS.chat;
  const userMessage = buildPrompt({ action, prompt, code, language, selectedCode, executionError, chatHistory });

  // Build conversation turns from history (bounded to last 10 exchanges)
  const boundedHistory = chatHistory.slice(-20); // Max 10 turns (20 messages)
  const contents = [];

  for (const msg of boundedHistory) {
    if (msg.role === "user" || msg.role === "model") {
      contents.push({ role: msg.role, parts: [{ text: msg.content }] });
    }
  }

  // Add current user message
  contents.push({ role: "user", parts: [{ text: userMessage }] });

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
    config: {
      systemInstruction,
      maxOutputTokens: 8192,
      temperature: action === "generate" ? 0.4 : 0.3,
    },
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini API.");

  return text;
}

module.exports = { callGemini };
