import { useState, useEffect, useCallback } from "react";

const API_BASE = "https://web-production-82dea.up.railway.app";

const INTENT_META = {
  meeting_request: { icon: "📅", color: "#6366f1", label: "Meeting Request" },
  reply_needed:    { icon: "💬", color: "#f59e0b", label: "Reply Needed" },
  urgent:          { icon: "🚨", color: "#ef4444", label: "Urgent" },
  spam_promo:      { icon: "🗑️", color: "#6b7280", label: "Promo" },
  fyi:             { icon: "📌", color: "#10b981", label: "FYI" },
};

function ConfidencePill({ value }) {
  const pct = Math.round((value || 0) * 100);
  const color = pct >= 90 ? "#10b981" : pct >= 70 ? "#f59e0b" : "#ef4444";
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color, background: color + "18", padding: "2px 8px", borderRadius: 99 }}>
      {pct}% confident
    </span>
  );
}

function ScoreBadge({ value }) {
  const pct = Math.round((value || 0) * 100);
  const color = pct >= 85 ? "#10b981" : pct >= 65 ? "#f59e0b" : "#ef4444";
  return (
    <span style={{ fontSize: 12, fontWeight: 700, color, background: color + "15", padding: "3px 10px", borderRadius: 99 }}>
      {pct}%
    </span>
  );
}

function StatCard({ label, value, color = "#6366f1", suffix = "" }) {
  return (
    <div style={{ background: "#fff", borderRadius: 12, padding: "16px 20px", border: "1px solid #e5e7eb", textAlign: "center" }}>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}{suffix}</div>
      <div style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function EmailCard({ item, onApprove, onReject, loading }) {
  const meta = INTENT_META[item.intent] || INTENT_META.fyi;
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>
      <div style={{ height: 3, background: meta.color }} />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
          <span style={{ fontSize: 22, flexShrink: 0 }}>{meta.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: meta.color, textTransform: "uppercase", letterSpacing: "0.08em" }}>{meta.label}</span>
              <ConfidencePill value={item.confidence} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.subject}</div>
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{item.from}</div>
          </div>
        </div>
        <div style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.6, background: "#f9fafb", borderRadius: 8, padding: "10px 12px", marginBottom: 12 }}>{item.reasoning}</div>
        {item.draft_reply && (
          <div style={{ marginBottom: 12 }}>
            <button onClick={() => setExpanded(e => !e)} style={{ fontSize: 12, fontWeight: 600, color: "#6366f1", background: "none", border: "none", cursor: "pointer", padding: 0, marginBottom: 6 }}>
              {expanded ? "▼" : "▶"} Draft reply
            </button>
            {expanded && <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.7, background: "#eef2ff", borderRadius: 8, padding: "10px 14px", borderLeft: "3px solid #6366f1", whiteSpace: "pre-wrap" }}>{item.draft_reply}</div>}
          </div>
        )}
        {item.meeting_details && (
          <div style={{ fontSize: 13, color: "#374151", background: "#f0fdf4", borderRadius: 8, padding: "10px 14px", borderLeft: "3px solid #10b981", marginBottom: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 4, color: "#065f46" }}>📅 Meeting details</div>
            {item.meeting_details.proposed_time && <div>🕐 {item.meeting_details.proposed_time}</div>}
            {item.meeting_details.topic && <div>💬 {item.meeting_details.topic}</div>}
            {item.meeting_details.duration_minutes && <div>⏱ {item.meeting_details.duration_minutes} min</div>}
          </div>
        )}
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => onApprove(item.email_id)} disabled={loading} style={{ flex: 1, padding: "9px 0", borderRadius: 8, background: loading ? "#d1fae5" : "#10b981", color: "#fff", border: "none", cursor: loading ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 14 }}>✅ Approve</button>
          <button onClick={() => onReject(item.email_id)} disabled={loading} style={{ flex: 1, padding: "9px 0", borderRadius: 8, background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb", cursor: loading ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 14 }}>❌ Reject</button>
        </div>
      </div>
    </div>
  );
}

function TraceCard({ trace }) {
  const [open, setOpen] = useState(false);
  const statusColor = trace.status === "success" ? "#10b981" : "#ef4444";
  const duration = trace.summary?.total_duration_ms;

  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden", marginBottom: 10 }}>
      <div onClick={() => setOpen(o => !o)} style={{ padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: statusColor, background: statusColor + "15", padding: "2px 8px", borderRadius: 99 }}>{trace.status}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#111827", fontFamily: "monospace" }}>[{trace.trace_id}]</span>
          <span style={{ fontSize: 12, color: "#9ca3af" }}>{new Date(trace.started_at).toLocaleTimeString()}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 12, color: "#6b7280" }}>{trace.summary?.emails_processed || 0} emails · {duration ? `${(duration/1000).toFixed(1)}s` : ""}</span>
          <span style={{ color: "#9ca3af" }}>{open ? "▲" : "▼"}</span>
        </div>
      </div>
      {open && (
        <div style={{ borderTop: "1px solid #f3f4f6", padding: "14px 18px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 14 }}>
            {[
              { l: "Processed", v: trace.summary?.emails_processed || 0 },
              { l: "Auto-executed", v: trace.summary?.auto_executed || 0 },
              { l: "Queued", v: trace.summary?.queued_for_approval || 0 },
            ].map(s => (
              <div key={s.l} style={{ background: "#f9fafb", borderRadius: 8, padding: "8px 12px", textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#6366f1" }}>{s.v}</div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>{s.l}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 8 }}>SPANS</div>
          {(trace.spans || []).map(span => (
            <div key={span.span_id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: "1px solid #f9fafb" }}>
              <span style={{ fontSize: 11, width: 8, height: 8, borderRadius: "50%", background: span.status === "success" ? "#10b981" : "#ef4444", flexShrink: 0, display: "inline-block" }} />
              <span style={{ fontSize: 13, color: "#374151", flex: 1 }}>{span.name}</span>
              <span style={{ fontSize: 12, color: "#9ca3af", fontFamily: "monospace" }}>{span.duration_ms}ms</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EvalCard({ evalRun }) {
  const [open, setOpen] = useState(false);
  const accuracy = evalRun.accuracy_pct || 0;
  const color = accuracy >= 85 ? "#10b981" : accuracy >= 65 ? "#f59e0b" : "#ef4444";

  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden", marginBottom: 10 }}>
      <div onClick={() => setOpen(o => !o)} style={{ padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, color: "#9ca3af" }}>{new Date(evalRun.evaluated_at).toLocaleString()}</span>
          <span style={{ fontSize: 12, color: "#6b7280" }}>{evalRun.total_evaluated} emails evaluated</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color }}>{accuracy.toFixed(0)}% accurate</span>
          <ScoreBadge value={evalRun.avg_overall_score} />
          <span style={{ color: "#9ca3af" }}>{open ? "▲" : "▼"}</span>
        </div>
      </div>
      {open && evalRun.decisions && (
        <div style={{ borderTop: "1px solid #f3f4f6", padding: "14px 18px" }}>
          {evalRun.decisions.map((d, i) => (
            <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid #f9fafb" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{d.subject?.substring(0, 50)}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <ScoreBadge value={d.overall_score} />
                  <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, background: d.correct ? "#d1fae5" : "#fee2e2", color: d.correct ? "#065f46" : "#991b1b", fontWeight: 700 }}>{d.correct ? "✓ correct" : "✗ flagged"}</span>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                Intent: <strong>{d.agent_intent}</strong>
                {d.suggested_intent && <span style={{ color: "#ef4444" }}> → should be <strong>{d.suggested_intent}</strong></span>}
              </div>
              {d.feedback && d.feedback !== "Correct." && (
                <div style={{ fontSize: 12, color: "#4b5563", marginTop: 4, fontStyle: "italic" }}>{d.feedback}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [tab, setTab] = useState("queue");
  const [pending, setPending] = useState([]);
  const [traces, setTraces] = useState([]);
  const [traceStats, setTraceStats] = useState(null);
  const [evals, setEvals] = useState([]);
  const [evalStats, setEvalStats] = useState(null);
  const [apiStatus, setApiStatus] = useState("loading");
  const [running, setRunning] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [runStats, setRunStats] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchPending = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/pending`);
      const data = await res.json();
      setPending(data.items || []);
      setApiStatus("healthy");
    } catch { setApiStatus("error"); }
  }, []);

  const fetchTraces = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/traces?limit=20`);
      const data = await res.json();
      setTraces(data.traces || []);
      setTraceStats(data.stats);
    } catch {}
  }, []);

  const fetchEvals = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/evals?limit=10`);
      const data = await res.json();
      setEvals(data.history || []);
      setEvalStats(data.stats);
    } catch {}
  }, []);

  useEffect(() => {
    fetchPending();
    fetchTraces();
    fetchEvals();
    const interval = setInterval(() => { fetchPending(); }, 10000);
    return () => clearInterval(interval);
  }, [fetchPending, fetchTraces, fetchEvals]);

  const handleRunAgent = async () => {
    setRunning(true);
    try {
      const res = await fetch(`${API_BASE}/run/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ max_emails: 5, unread_only: false }),
      });
      const data = await res.json();
      setRunStats(data);
      await fetchPending();
      await fetchTraces();
      showToast(`Processed ${data.emails_processed} emails — ${data.queued_for_approval || 0} queued`);
    } catch { showToast("Failed to reach agent API", "error"); }
    finally { setRunning(false); }
  };

  const handleRunEval = async () => {
    setEvaluating(true);
    try {
      const res = await fetch(`${API_BASE}/evals/run`, { method: "POST" });
      const data = await res.json();
      await fetchEvals();
      showToast(`Eval complete — ${data.accuracy_pct?.toFixed(0)}% accurate`);
    } catch { showToast("Eval failed", "error"); }
    finally { setEvaluating(false); }
  };

  const handleApprove = async (emailId) => {
    setLoadingId(emailId);
    try {
      await fetch(`${API_BASE}/approve/${emailId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      setPending(p => p.filter(i => i.email_id !== emailId));
      showToast("Action approved and executed");
    } catch { showToast("Approval failed", "error"); }
    finally { setLoadingId(null); }
  };

  const handleReject = async (emailId) => {
    setLoadingId(emailId);
    try {
      await fetch(`${API_BASE}/reject/${emailId}`, { method: "POST" });
      setPending(p => p.filter(i => i.email_id !== emailId));
      showToast("Action rejected", "info");
    } catch { showToast("Rejection failed", "error"); }
    finally { setLoadingId(null); }
  };

  const tabs = [
    { id: "queue", label: `Queue${pending.length > 0 ? ` (${pending.length})` : ""}` },
    { id: "traces", label: "Traces" },
    { id: "evals", label: "Evals" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb", fontFamily: "'Inter', system-ui, sans-serif" }}>
      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: toast.type === "error" ? "#ef4444" : toast.type === "info" ? "#6366f1" : "#10b981", color: "#fff", padding: "12px 24px", borderRadius: 10, fontWeight: 600, fontSize: 14, zIndex: 999, boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "0 24px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 22 }}>🤖</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>Email Agent</div>
              <div style={{ fontSize: 12, color: "#9ca3af" }}>Approval Dashboard</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99, background: apiStatus === "healthy" ? "#d1fae5" : "#fee2e2", color: apiStatus === "healthy" ? "#065f46" : "#991b1b" }}>
              ● {apiStatus === "healthy" ? "API connected" : "API unreachable"}
            </span>
            <button onClick={handleRunEval} disabled={evaluating} style={{ padding: "7px 14px", borderRadius: 8, background: evaluating ? "#f3f4f6" : "#fff", color: "#374151", border: "1px solid #e5e7eb", cursor: evaluating ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13 }}>
              {evaluating ? "Evaluating..." : "📊 Run Eval"}
            </button>
            <button onClick={handleRunAgent} disabled={running} style={{ padding: "8px 18px", borderRadius: 8, background: running ? "#e0e7ff" : "#6366f1", color: running ? "#6366f1" : "#fff", border: "none", cursor: running ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 14 }}>
              {running ? "Running..." : "▶ Run Agent"}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", gap: 2 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "10px 18px", background: "none", border: "none", borderBottom: tab === t.id ? "2px solid #6366f1" : "2px solid transparent", color: tab === t.id ? "#6366f1" : "#6b7280", fontWeight: tab === t.id ? 700 : 500, fontSize: 14, cursor: "pointer" }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 24px" }}>

        {/* ── QUEUE TAB ── */}
        {tab === "queue" && (
          <>
            {runStats && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
                <StatCard label="Processed" value={runStats.emails_processed} color="#6366f1" />
                <StatCard label="Auto-executed" value={runStats.auto_executed} color="#10b981" />
                <StatCard label="Needs review" value={runStats.queued_for_approval || 0} color="#f59e0b" />
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", margin: 0 }}>
                Pending Review
                {pending.length > 0 && <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 700, background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: 99 }}>{pending.length}</span>}
              </h2>
              <button onClick={fetchPending} style={{ fontSize: 12, color: "#6b7280", background: "none", border: "1px solid #e5e7eb", borderRadius: 6, padding: "5px 10px", cursor: "pointer" }}>↻ Refresh</button>
            </div>
            {pending.length === 0 ? (
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: "48px 24px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>✨</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#111827", marginBottom: 6 }}>Nothing to review</div>
                <div style={{ fontSize: 14, color: "#9ca3af" }}>Click "Run Agent" to fetch and classify your latest emails</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {pending.map(item => (
                  <EmailCard key={item.email_id} item={item} onApprove={handleApprove} onReject={handleReject} loading={loadingId === item.email_id} />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── TRACES TAB ── */}
        {tab === "traces" && (
          <>
            {traceStats && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
                <StatCard label="Total Runs" value={traceStats.total_runs} color="#6366f1" />
                <StatCard label="Success Rate" value={traceStats.success_rate} color="#10b981" suffix="%" />
                <StatCard label="Emails Processed" value={traceStats.total_emails_processed} color="#f59e0b" />
                <StatCard label="Avg Duration" value={traceStats.avg_duration_ms ? (traceStats.avg_duration_ms/1000).toFixed(1) : 0} color="#6b7280" suffix="s" />
              </div>
            )}
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 16 }}>Run Traces</h2>
            {traces.length === 0 ? (
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: "48px 24px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#111827" }}>No traces yet</div>
                <div style={{ fontSize: 14, color: "#9ca3af", marginTop: 6 }}>Run the agent to see traces here</div>
              </div>
            ) : traces.map(t => <TraceCard key={t.trace_id} trace={t} />)}
          </>
        )}

        {/* ── EVALS TAB ── */}
        {tab === "evals" && (
          <>
            {evalStats && evalStats.total_eval_runs > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
                <StatCard label="Avg Accuracy" value={evalStats.avg_accuracy_pct?.toFixed(0)} color="#10b981" suffix="%" />
                <StatCard label="Avg Score" value={(evalStats.avg_overall_score * 100)?.toFixed(0)} color="#6366f1" suffix="%" />
                <StatCard label="Eval Runs" value={evalStats.total_eval_runs} color="#f59e0b" />
              </div>
            )}
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 16 }}>Evaluation History</h2>
            {evals.length === 0 ? (
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: "48px 24px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#111827" }}>No evals yet</div>
                <div style={{ fontSize: 14, color: "#9ca3af", marginTop: 6 }}>Click "Run Eval" to grade the agent's classifications</div>
              </div>
            ) : evals.map((e, i) => <EvalCard key={i} evalRun={e} />)}
          </>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
