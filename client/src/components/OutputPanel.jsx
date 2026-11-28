import { useState } from "react";

const IconTerminal = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 17 10 11 4 5" />
    <line x1="12" y1="19" x2="20" y2="19" />
  </svg>
);
const IconInput = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 10 4 15 9 20" />
    <path d="M20 4v7a4 4 0 0 1-4 4H4" />
  </svg>
);
const IconX = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconTrash = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

function getExecutionDiagnosis(output) {
  if (!output) return null;

  const status = (output.status || "").toLowerCase();
  const details = [output.compile_output, output.stderr].filter(Boolean).join("\n");
  const diagnostic = `${status}\n${details}`.toLowerCase();

  if (["accepted", "completed", "done"].includes(status)) return null;

  if (diagnostic.includes("time limit exceeded") || diagnostic.includes("timed out")) {
    return {
      title: "Execution took too long",
      explanation: "The program did not finish within the runner's time limit.",
      solution: "Check for infinite loops or repeated work, then optimize the slow section.",
    };
  }

  if (diagnostic.includes("memory limit exceeded")) {
    return {
      title: "Memory limit exceeded",
      explanation: "The program used more memory than the runner allows.",
      solution: "Reduce large allocations, avoid storing unnecessary data, and check for unbounded growth.",
    };
  }

  if (status.includes("wrong answer")) {
    return {
      title: "Output did not match",
      explanation: "The program ran, but its result did not match the expected output.",
      solution: "Check the algorithm, edge cases, and exact output formatting.",
    };
  }

  if (diagnostic.includes("unsupported language")) {
    return {
      title: "Unsupported language",
      explanation: "The execution service does not support the selected language.",
      solution: "Choose one of the languages available in the editor and run again.",
    };
  }

  if (/syntaxerror|syntax error|indentationerror|unexpected token|invalid syntax|expected .* before/.test(diagnostic)) {
    return {
      title: "Syntax or compilation error",
      explanation: "The compiler or interpreter found code it cannot parse.",
      solution: "Start at the first reported line and check nearby punctuation, brackets, quotes, and indentation.",
    };
  }

  if (/zerodivisionerror|division by zero|\/ by zero/.test(diagnostic)) {
    return {
      title: "Division by zero",
      explanation: "A calculation tried to divide by zero.",
      solution: "Check the divisor before dividing and handle the zero case.",
    };
  }

  if (/indexerror|index out of range|arrayindexoutofboundsexception|out of bounds/.test(diagnostic)) {
    return {
      title: "Index out of range",
      explanation: "The code accessed an array, list, or string position that does not exist.",
      solution: "Check the collection length and make sure indexes stay within its valid range.",
    };
  }

  if (/nullpointerexception|nullreferenceexception|nonetype.*has no attribute|cannot read propert(?:y|ies) of (?:null|undefined)/.test(diagnostic)) {
    return {
      title: "Missing or null value",
      explanation: "The code tried to use a value that is null or undefined.",
      solution: "Check where the value is assigned and guard against missing values before accessing it.",
    };
  }

  if (/modulenotfounderror|no module named|cannot find module|importerror/.test(diagnostic)) {
    return {
      title: "Import or module not found",
      explanation: "The program refers to a module that is unavailable or named incorrectly.",
      solution: "Check the import spelling and use only modules supported by the execution environment.",
    };
  }

  if (/referenceerror|nameerror|is not defined|not declared|cannot find (?:name|value|function|type)|undefined:\s+\w+/.test(diagnostic)) {
    return {
      title: "Undefined name",
      explanation: "The code uses a variable or function that is not defined in this scope.",
      solution: "Check its spelling and scope, and define it before using it.",
    };
  }

  if (/typeerror|type mismatch|incompatible types|cannot convert/.test(diagnostic)) {
    return {
      title: "Type mismatch",
      explanation: "An operation received a value of an unexpected type.",
      solution: "Check the values passed to the operation and convert or validate them as needed.",
    };
  }

  if (/stackoverflowerror|recursionerror|maximum call stack size exceeded/.test(diagnostic)) {
    return {
      title: "Recursion limit reached",
      explanation: "Recursive calls continued too deeply or did not reach a stopping condition.",
      solution: "Add or correct the base case, and check that each recursive call makes progress.",
    };
  }

  if (/segmentation fault|sigsegv|access violation/.test(diagnostic)) {
    return {
      title: "Invalid memory access",
      explanation: "The program accessed memory it does not own or that is outside a valid range.",
      solution: "Check pointer initialization, array bounds, and object lifetimes.",
    };
  }

  if (status.includes("compilation error") || output.compile_output) {
    return {
      title: "Compilation error",
      explanation: "The source could not be compiled, so it was not run.",
      solution: "Use the first compiler diagnostic to locate the problem, then fix that line before later errors.",
    };
  }

  if (status.includes("execution error") || status.includes("internal error")) {
    return {
      title: "Execution service error",
      explanation: "The code runner could not complete this run; it may not be caused by your code.",
      solution: "Try running it again. If it continues, check the execution service and the raw error details below.",
    };
  }

  if (output.stderr || status.includes("runtime error")) {
    return {
      title: "Runtime error",
      explanation: "The program started but failed while it was running.",
      solution: "Use the error details below to find the failing operation, then check its inputs and assumptions.",
    };
  }

  return null;
}

export default function OutputPanel({
  output,
  isRunning,
  stdin,
  setStdin,
  onClearOutput,
}) {
  const [activeTab, setActiveTab] = useState("output");

  const diagnosis  = getExecutionDiagnosis(output);
  const hasError   = Boolean(diagnosis);
  const isAccepted = ["accepted", "completed", "done"].includes(output?.status?.toLowerCase());
  const statusKind = hasError ? "error" : isAccepted ? "success" : "info";

  return (
    <div className="output-panel">
      {/* Header */}
      <div className="output-header">
        <div className="output-tabs">
          <button
            className={`tab-btn${activeTab === "output" ? " active" : ""}`}
            onClick={() => setActiveTab("output")}
            aria-selected={activeTab === "output"}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <IconTerminal />
              Output
            </span>
          </button>
          <button
            className={`tab-btn${activeTab === "stdin" ? " active" : ""}`}
            onClick={() => setActiveTab("stdin")}
            aria-selected={activeTab === "stdin"}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <IconInput />
              Stdin
            </span>
          </button>
        </div>

        <div className="output-controls">
          <div className="output-meta">
            {output?.time   && <span className="metric-chip">⏱ {output.time}</span>}
            {output?.memory && <span className="metric-chip">🧠 {output.memory}</span>}
            {output?.status && (
              <span className={`status-badge ${statusKind}`}>
                {output.status}
              </span>
            )}
          </div>
          {output && (
            <button
              className="icon-btn"
              onClick={onClearOutput}
              title="Clear output"
              aria-label="Clear output"
            >
              <IconTrash />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="output-body">
        {activeTab === "stdin" ? (
          <textarea
            className="stdin-input"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Enter standard input (stdin) for your program…&#10;Each line is a separate input."
            spellCheck="false"
            aria-label="Standard input"
          />
        ) : (
          <>
            {/* Running */}
            {isRunning && (
              <div className="running-state">
                <span className="spinner" />
                <div>
                  <div className="running-label">Executing…</div>
                  <div className="running-sub">Sending to Judge0 sandbox</div>
                </div>
              </div>
            )}

            {/* Empty */}
            {!isRunning && !output && (
              <div className="placeholder-state">
                <span className="placeholder-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </span>
                <span>
                  Press <span className="kbd">⌘</span><span className="kbd">↵</span> or click <strong>Run</strong> to execute
                </span>
              </div>
            )}

            {/* Results */}
            {!isRunning && output && (
              <div className="output-content">
                {diagnosis && (
                  <section className="execution-diagnosis" role="note">
                    <strong>{diagnosis.title}</strong>
                    <p>{diagnosis.explanation}</p>
                    <p><b>Try:</b> {diagnosis.solution}</p>
                  </section>
                )}
                {output.stdout && (
                  <div className="output-block">
                    <span className="block-label stdout-label">stdout</span>
                    <pre className="out stdout">{output.stdout}</pre>
                  </div>
                )}
                {output.compile_output && (
                  <div className="output-block">
                    <span className="block-label compile-label">compiler output</span>
                    <pre className="out compile-err">{output.compile_output}</pre>
                  </div>
                )}
                {output.stderr && (
                  <div className="output-block">
                    <span className="block-label stderr-label">stderr</span>
                    <pre className="out stderr">{output.stderr}</pre>
                  </div>
                )}
                {!output.stdout && !output.compile_output && !output.stderr && !diagnosis && (
                  <div className="placeholder-state" style={{ height: "auto", paddingTop: 8 }}>
                    Program exited with no output.
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
