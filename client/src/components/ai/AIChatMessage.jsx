import AICodeBlock from "./AICodeBlock";

/**
 * Parses markdown text and renders it with:
 *  - Fenced code blocks → AICodeBlock
 *  - Bold (**text**)
 *  - Inline code (`code`)
 *  - Headers (## H2, ### H3)
 *  - Bullet lists (- item)
 *  - Numbered lists (1. item)
 *  - Paragraphs
 */
function parseMarkdown(text, editorRef, hasSelection) {
  if (!text) return [];

  const elements = [];
  let counter = 0;

  // Split on fenced code blocks first
  const parts = text.split(/(```[\s\S]*?```)/g);

  for (const part of parts) {
    counter++;
    const fenceMatch = part.match(/^```(\w*)\n?([\s\S]*?)```$/);

    if (fenceMatch) {
      const lang = fenceMatch[1] || "";
      const code = fenceMatch[2];
      elements.push(
        <AICodeBlock
          key={`code-${counter}`}
          code={code}
          language={lang}
          editorRef={editorRef}
          hasSelection={hasSelection}
        />
      );
      continue;
    }

    // Parse regular markdown in this segment
    const lines = part.split("\n");
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Skip empty lines (they create spacing via CSS)
      if (!line.trim()) {
        i++;
        continue;
      }

      // H2
      if (line.startsWith("## ")) {
        elements.push(
          <h2 key={`h2-${counter}-${i}`} className="ai-md-h2">
            {renderInline(line.slice(3))}
          </h2>
        );
        i++;
        continue;
      }

      // H3
      if (line.startsWith("### ")) {
        elements.push(
          <h3 key={`h3-${counter}-${i}`} className="ai-md-h3">
            {renderInline(line.slice(4))}
          </h3>
        );
        i++;
        continue;
      }

      // H4
      if (line.startsWith("#### ")) {
        elements.push(
          <h4 key={`h4-${counter}-${i}`} className="ai-md-h4">
            {renderInline(line.slice(5))}
          </h4>
        );
        i++;
        continue;
      }

      // Horizontal rule
      if (/^[-*]{3,}$/.test(line.trim())) {
        elements.push(<hr key={`hr-${counter}-${i}`} className="ai-md-hr" />);
        i++;
        continue;
      }

      // Unordered list
      if (/^[\s]*[-*+] /.test(line)) {
        const listItems = [];
        while (i < lines.length && /^[\s]*[-*+] /.test(lines[i])) {
          listItems.push(
            <li key={`li-${counter}-${i}`} className="ai-md-li">
              {renderInline(lines[i].replace(/^[\s]*[-*+] /, ""))}
            </li>
          );
          i++;
        }
        elements.push(
          <ul key={`ul-${counter}-${i}`} className="ai-md-ul">
            {listItems}
          </ul>
        );
        continue;
      }

      // Ordered list
      if (/^\d+\. /.test(line)) {
        const listItems = [];
        while (i < lines.length && /^\d+\. /.test(lines[i])) {
          listItems.push(
            <li key={`oli-${counter}-${i}`} className="ai-md-li">
              {renderInline(lines[i].replace(/^\d+\. /, ""))}
            </li>
          );
          i++;
        }
        elements.push(
          <ol key={`ol-${counter}-${i}`} className="ai-md-ol">
            {listItems}
          </ol>
        );
        continue;
      }

      // Blockquote
      if (line.startsWith("> ")) {
        elements.push(
          <blockquote key={`bq-${counter}-${i}`} className="ai-md-blockquote">
            {renderInline(line.slice(2))}
          </blockquote>
        );
        i++;
        continue;
      }

      // Paragraph
      const paragraphLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].startsWith("## ") &&
        !lines[i].startsWith("### ") &&
        !lines[i].startsWith("#### ") &&
        !/^[\s]*[-*+] /.test(lines[i]) &&
        !/^\d+\. /.test(lines[i]) &&
        !lines[i].startsWith("> ") &&
        !/^[-*]{3,}$/.test(lines[i].trim())
      ) {
        paragraphLines.push(lines[i]);
        i++;
      }

      if (paragraphLines.length > 0) {
        elements.push(
          <p key={`p-${counter}-${i}`} className="ai-md-p">
            {renderInline(paragraphLines.join(" "))}
          </p>
        );
      }
    }
  }

  return elements;
}

/**
 * Renders inline markdown: bold, italic, inline code
 */
function renderInline(text) {
  if (!text) return null;

  const parts = [];
  // Pattern: **bold**, *italic*, `code`
  const regex = /(\*\*[\s\S]+?\*\*|\*[\s\S]+?\*|`[^`]+`)/g;
  let last = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    // Text before match
    if (match.index > last) {
      parts.push(<span key={idx++}>{text.slice(last, match.index)}</span>);
    }

    const raw = match[0];
    if (raw.startsWith("**")) {
      parts.push(<strong key={idx++} className="ai-md-bold">{raw.slice(2, -2)}</strong>);
    } else if (raw.startsWith("*")) {
      parts.push(<em key={idx++} className="ai-md-italic">{raw.slice(1, -1)}</em>);
    } else if (raw.startsWith("`")) {
      parts.push(<code key={idx++} className="ai-md-inline-code">{raw.slice(1, -1)}</code>);
    }

    last = match.index + raw.length;
  }

  if (last < text.length) {
    parts.push(<span key={idx++}>{text.slice(last)}</span>);
  }

  return parts.length > 0 ? parts : text;
}

/* ── AI Message Icons ─────────────────────────────────────── */
const IconSparkle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6z" />
  </svg>
);
const IconUser = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const IconRefresh = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

/**
 * Renders a single chat message (user or AI).
 * Props:
 *   message     - { role: "user"|"assistant", content: string, action?: string, error?: boolean }
 *   editorRef   - forwarded to code blocks
 *   hasSelection - forwarded to code blocks
 *   onRetry     - callback for error retry
 */
export default function AIChatMessage({ message, editorRef, hasSelection, onRetry }) {
  const isUser = message.role === "user";
  const isError = message.error === true;

  const ACTION_LABELS = {
    explain: "Explain Code",
    debug: "Debug Code",
    generate: "Generate Code",
    review: "Review Code",
    refactor: "Refactor Code",
    chat: null,
  };

  const actionLabel = message.action ? ACTION_LABELS[message.action] : null;

  return (
    <div className={`ai-message ${isUser ? "ai-message-user" : "ai-message-assistant"} ${isError ? "ai-message-error" : ""}`}>
      {/* Avatar */}
      <div className={`ai-message-avatar ${isUser ? "ai-avatar-user" : "ai-avatar-ai"}`}>
        {isUser ? <IconUser /> : <IconSparkle />}
      </div>

      {/* Content */}
      <div className="ai-message-body">
        {/* Action label badge */}
        {!isUser && actionLabel && (
          <div className="ai-action-badge">
            <span>{actionLabel}</span>
          </div>
        )}

        {isUser && (
          <span className="ai-message-author">{message.username || "You"}</span>
        )}

        {/* Message content */}
        <div className={`ai-message-content ${isUser ? "ai-message-content-user" : "ai-message-content-ai"}`}>
          {isUser ? (
            <p className="ai-md-p">{message.content}</p>
          ) : isError ? (
            <div className="ai-error-content">
              <p className="ai-md-p" style={{ color: "var(--danger)" }}>{message.content}</p>
              {onRetry && (
                <button className="ai-retry-btn" onClick={onRetry}>
                  <IconRefresh />
                  Try again
                </button>
              )}
            </div>
          ) : (
            <div className="ai-markdown">
              {parseMarkdown(message.content, editorRef, hasSelection)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
