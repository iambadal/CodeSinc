import { useState, useCallback } from "react";

const COPY_TIMEOUT = 2000;

/* ── Inline SVG Icons ─────────────────────────────────────── */
const IconCopy = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
const IconCheck = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const IconInsert = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14M5 12l7 7 7-7" />
  </svg>
);
const IconReplace = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h7v7H4zM13 13h7v7h-7z" />
    <path d="M11 7.5h2a2 2 0 0 1 2 2v2.5" />
  </svg>
);

/**
 * Renders a syntax-highlighted code block extracted from AI response.
 * Props:
 *   code        - the raw code string
 *   language    - language identifier (from markdown fence)
 *   editorRef   - Monaco editor ref (optional)
 *   hasSelection - whether user has selected code in editor (optional)
 */
export default function AICodeBlock({ code, language, editorRef, hasSelection }) {
  const [copied, setCopied] = useState(false);
  const [inserted, setInserted] = useState(false);
  const [replaced, setReplaced] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), COPY_TIMEOUT);
    });
  }, [code]);

  const handleInsertAtCursor = useCallback(() => {
    const editor = editorRef?.current;
    if (!editor) return;

    const position = editor.getPosition();
    const range = {
      startLineNumber: position.lineNumber,
      startColumn: position.column,
      endLineNumber: position.lineNumber,
      endColumn: position.column,
    };

    editor.executeEdits("ai-insert", [{ range, text: code, forceMoveMarkers: true }]);
    editor.focus();
    setInserted(true);
    setTimeout(() => setInserted(false), COPY_TIMEOUT);
  }, [code, editorRef]);

  const handleReplaceSelection = useCallback(() => {
    const editor = editorRef?.current;
    if (!editor) return;

    const selection = editor.getSelection();
    if (!selection) return;

    editor.executeEdits("ai-replace", [{ range: selection, text: code, forceMoveMarkers: true }]);
    editor.focus();
    setReplaced(true);
    setTimeout(() => setReplaced(false), COPY_TIMEOUT);
  }, [code, editorRef]);

  return (
    <div className="ai-code-block">
      {/* Header bar */}
      <div className="ai-code-block-header">
        <span className="ai-code-lang">{language || "code"}</span>
        <div className="ai-code-actions">
          <button
            className="ai-code-btn"
            onClick={handleCopy}
            title="Copy code"
          >
            {copied ? <IconCheck /> : <IconCopy />}
            {copied ? "Copied" : "Copy"}
          </button>

          {editorRef && (
            <>
              <button
                className="ai-code-btn ai-code-btn-insert"
                onClick={handleInsertAtCursor}
                title="Insert at cursor position in editor"
              >
                {inserted ? <IconCheck /> : <IconInsert />}
                {inserted ? "Inserted" : "Insert"}
              </button>

              {hasSelection && (
                <button
                  className="ai-code-btn ai-code-btn-replace"
                  onClick={handleReplaceSelection}
                  title="Replace selected code in editor"
                >
                  {replaced ? <IconCheck /> : <IconReplace />}
                  {replaced ? "Replaced" : "Replace"}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Code content */}
      <div className="ai-code-content">
        <pre><code>{code}</code></pre>
      </div>
    </div>
  );
}
