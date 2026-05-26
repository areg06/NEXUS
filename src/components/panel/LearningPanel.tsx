import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { useRoadmapStore } from "../../store/useRoadmapStore";
import { NodeState, ChallengeType } from "../../types";
import { validateAnswer } from "../../utils/validateAnswer";

export default function LearningPanel() {
  const activeRoadmap = useRoadmapStore((s) => s.activeRoadmap);
  const selectedNodeId = useRoadmapStore((s) => s.selectedNodeId);
  const nodeStates = useRoadmapStore((s) => s.userProgress.nodeStates);
  const selectNode = useRoadmapStore((s) => s.selectNode);
  const deselectNode = useRoadmapStore((s) => s.deselectNode);
  const completeNode = useRoadmapStore((s) => s.completeNode);

  const [answer, setAnswer] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [validationResult, setValidationResult] = useState<{ pass: boolean; feedback: string } | null>(null);
  const [shake, setShake] = useState(false);

  // Reset state when selected node changes
  useEffect(() => {
    setAnswer("");
    setIsVerifying(false);
    setValidationResult(null);
    setShake(false);
  }, [selectedNodeId]);

  if (!activeRoadmap || !selectedNodeId) return null;

  const node = activeRoadmap.nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const currentState = nodeStates[node.id] ?? NodeState.LOCKED;
  const isCompleted = currentState === NodeState.COMPLETED;

  // Cap lesson to 5 paragraphs
  const lessonParagraphs = node.lesson.split("\n\n");
  const cappedLesson = lessonParagraphs.slice(0, 5).join("\n\n");

  const handleVerify = async () => {
    if (!answer.trim()) return;
    setIsVerifying(true);
    setValidationResult(null);

    try {
      const result = await validateAnswer(node, answer);
      setValidationResult(result);
      if (result.pass) {
        completeNode(node.id);
      } else {
        // Trigger shake animation
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    } catch (err) {
      setValidationResult({ pass: false, feedback: "Error verifying answer. Please try again." });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleNextNode = () => {
    const latestStates = useRoadmapStore.getState().userProgress.nodeStates;
    const nextAvailable = activeRoadmap.nodes.find((n) => latestStates[n.id] === NodeState.AVAILABLE);
    if (nextAvailable) {
      selectNode(nextAvailable.id);
    }
  };

  const hasNextAvailable = activeRoadmap.nodes.some(
    (n) => useRoadmapStore.getState().userProgress.nodeStates[n.id] === NodeState.AVAILABLE
  );

  return (
    <>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .shake-animation {
          animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes spring-scale {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .spring-scale-animation {
          animation: spring-scale 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .fade-transition {
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        
        /* Markdown styling */
        .markdown-content h2 {
          font-size: 1.1rem;
          font-weight: 700;
          color: #f1f5f9;
          margin-bottom: 1rem;
          margin-top: 1.5rem;
        }
        .markdown-content h2:first-child {
          margin-top: 0;
        }
        .markdown-content p {
          margin-bottom: 1rem;
          color: #cbd5e1;
          line-height: 1.6;
        }
        .markdown-content code {
          background: #1e1e2e;
          padding: 0.15rem 0.3rem;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.85em;
          color: #818cf8;
        }
        .markdown-content pre {
          background: #1e1e2e;
          padding: 1rem;
          border-radius: 8px;
          overflow-x: auto;
          margin-bottom: 1rem;
        }
        .markdown-content pre code {
          background: transparent;
          padding: 0;
          color: #e2e8f0;
        }
        .markdown-content strong {
          color: #f8fafc;
          font-weight: 600;
        }
      `}</style>

      {/* Header */}
      <header
        style={{
          height: 56,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
          borderBottom: "1px solid #1e1e2e",
          background: "#13131a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: "#312e81",
              color: "#a5b4fc",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.75rem",
              fontWeight: 800,
            }}
          >
            {node.level}
          </span>
          <h2 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 600, color: "#f8fafc" }}>
            {node.title}
          </h2>
        </div>
        <button
          onClick={deselectNode}
          style={{
            background: "transparent",
            border: "none",
            color: "#64748b",
            cursor: "pointer",
            padding: "0.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#f1f5f9")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
          aria-label="Close panel"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative p-6 md:p-8" style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
        
        {/* ── Pane A: The Micro-Dose Lesson ── */}
        <section>
          <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-3" style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", borderBottom: "1px solid #1e1e2e", paddingBottom: "0.75rem" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: "50%", background: "rgba(99, 102, 241, 0.2)", color: "#818cf8", fontWeight: 700, fontSize: "0.75rem", border: "1px solid rgba(99, 102, 241, 0.3)" }}>A</span>
            <h2 style={{ margin: 0, fontFamily: "inherit", fontSize: "1.1rem", fontWeight: 700, color: "#e2e8f0" }}>The Micro-Dose Lesson</h2>
          </div>
          <div className="markdown-content" style={{ fontSize: "0.95rem" }} tabIndex={0}>
            <ReactMarkdown>{cappedLesson}</ReactMarkdown>
            {lessonParagraphs.length > 5 && (
              <p style={{ color: "#64748b", fontStyle: "italic", fontSize: "0.85rem", marginTop: "1rem" }}>
                (Lesson truncated for preview...)
              </p>
            )}
          </div>
        </section>

        {/* ── Pane B: The Practical Application Challenge ── */}
        <section>
          <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-3" style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", borderBottom: "1px solid #1e1e2e", paddingBottom: "0.75rem" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: "50%", background: "rgba(99, 102, 241, 0.2)", color: "#818cf8", fontWeight: 700, fontSize: "0.75rem", border: "1px solid rgba(99, 102, 241, 0.3)" }}>B</span>
            <h2 style={{ margin: 0, fontFamily: "inherit", fontSize: "1.1rem", fontWeight: 700, color: "#e2e8f0" }}>The Practical Application Challenge</h2>
          </div>
          <div
            tabIndex={0}
            style={{
              background: "rgba(99, 102, 241, 0.05)",
              border: "1px solid rgba(99, 102, 241, 0.2)",
              borderRadius: "12px",
              padding: "1.25rem",
              color: "#e2e8f0",
              fontSize: "0.95rem",
              lineHeight: 1.6,
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 2px rgba(99, 102, 241, 0.3)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <div style={{ background: "#4f46e5", color: "#fff", fontSize: "0.65rem", fontWeight: 700, padding: "0.15rem 0.4rem", borderRadius: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {node.challengeType.replace("_", " ")}
              </div>
            </div>
            <ReactMarkdown>{node.challenge}</ReactMarkdown>
          </div>
        </section>

        {/* ── Pane C: The Active Validation Input ── */}
        <section style={{ paddingBottom: "2rem" }}>
          <div className="flex items-center gap-3 mb-4 border-b border-slate-800 pb-3" style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", borderBottom: "1px solid #1e1e2e", paddingBottom: "0.75rem" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, borderRadius: "50%", background: "rgba(99, 102, 241, 0.2)", color: "#818cf8", fontWeight: 700, fontSize: "0.75rem", border: "1px solid rgba(99, 102, 241, 0.3)" }}>C</span>
            <h2 style={{ margin: 0, fontFamily: "inherit", fontSize: "1.1rem", fontWeight: 700, color: "#e2e8f0" }}>The Active Validation Input</h2>
          </div>

          {isCompleted && (!validationResult || validationResult.pass) ? (
            // Success state (either freshly completed or already completed)
            <div className="fade-transition" style={{ opacity: 1, transform: "translateY(0)" }}>
              {validationResult?.pass ? (
                <div style={{ background: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34, 197, 94, 0.2)", borderRadius: "12px", padding: "1.5rem", textAlign: "center" }}>
                  <div className="spring-scale-animation" style={{ width: 48, height: 48, background: "#22c55e", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <h3 style={{ margin: "0 0 0.5rem", color: "#f8fafc", fontSize: "1.1rem" }}>Node Complete!</h3>
                  <p style={{ margin: "0 0 1.5rem", color: "#bbf7d0", fontSize: "0.85rem", lineHeight: 1.5 }}>
                    {validationResult.feedback}
                  </p>
                  
                  {hasNextAvailable ? (
                    <button
                      onClick={handleNextNode}
                      style={{ background: "#22c55e", color: "#064e3b", border: "none", padding: "0.6rem 1.2rem", borderRadius: "8px", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", width: "100%", transition: "opacity 0.2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                    >
                      View Next Node
                    </button>
                  ) : (
                    <div style={{ background: "#14532d", color: "#4ade80", padding: "0.6rem", borderRadius: "8px", fontWeight: 700, fontSize: "0.9rem" }}>
                      Track Complete! 🎉
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ background: "rgba(34, 197, 94, 0.15)", color: "#4ade80", padding: "1rem", borderRadius: "8px", display: "flex", alignItems: "center", gap: "0.75rem", fontWeight: 600 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Completed
                </div>
              )}
            </div>
          ) : (
            // Input state
            <div className="fade-transition" style={{ opacity: 1, transform: "translateY(0)", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {node.challengeType === ChallengeType.AI_EVALUATED ? (
                <textarea
                  className={shake ? "shake-animation" : ""}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your explanation or code here..."
                  style={{
                    width: "100%",
                    minHeight: "120px",
                    background: "#111120",
                    border: `1px solid ${shake ? "#ef4444" : "#334155"}`,
                    borderRadius: "8px",
                    padding: "1rem 1.25rem",
                    color: "#f8fafc",
                    fontFamily: "inherit",
                    fontSize: "0.95rem",
                    resize: "vertical",
                    outline: "none",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => { if (!shake) { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 3px rgba(99, 102, 241, 0.15)"; } }}
                  onBlur={(e) => { if (!shake) { e.target.style.borderColor = "#334155"; e.target.style.boxShadow = "none"; } }}
                />
              ) : (
                <input
                  type="text"
                  className={shake ? "shake-animation" : ""}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleVerify();
                  }}
                  placeholder="Your answer..."
                  style={{
                    width: "100%",
                    background: "#111120",
                    border: `1px solid ${shake ? "#ef4444" : "#334155"}`,
                    borderRadius: "8px",
                    padding: "1rem 1.25rem",
                    color: "#f8fafc",
                    fontFamily: "inherit",
                    fontSize: "0.95rem",
                    outline: "none",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => { if (!shake) { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 3px rgba(99, 102, 241, 0.15)"; } }}
                  onBlur={(e) => { if (!shake) { e.target.style.borderColor = "#334155"; e.target.style.boxShadow = "none"; } }}
                />
              )}

              <button
                onClick={handleVerify}
                disabled={!answer.trim() || isVerifying}
                style={{
                  width: "100%",
                  padding: "1rem",
                  background: !answer.trim() ? "#1e293b" : "#4f46e5",
                  color: !answer.trim() ? "#64748b" : "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  cursor: !answer.trim() || isVerifying ? "not-allowed" : "pointer",
                  transition: "background 0.2s, transform 0.1s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
              >
                {isVerifying ? (
                  <>
                    <svg
                      className="animate-spin"
                      style={{ width: "1.25rem", height: "1.25rem" }}
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Verifying...
                  </>
                ) : (
                  "Run Verification Check"
                )}
              </button>

              {validationResult && !validationResult.pass && (
                <div
                  style={{
                    marginTop: "0.5rem",
                    padding: "1rem",
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      background: "#ef4444",
                      color: "#fff",
                      borderRadius: "50%",
                      width: 20,
                      height: 20,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    !
                  </div>
                  <div>
                    <strong style={{ color: "#fca5a5", fontSize: "0.9rem", display: "block", marginBottom: "0.25rem" }}>
                      Verification Failed
                    </strong>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "#f87171", lineHeight: 1.5 }}>
                      {validationResult.feedback}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
