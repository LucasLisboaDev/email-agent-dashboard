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
  const pct = Math.round(value * 100);
  const color = pct >= 90 ? "#10b981" : pct >= 70 ? "#f59e0b" : "#ef4444";
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, letterSpacing: "0.05em",
      color, background: color + "18",
      padding: "2px 8px", borderRadius: 99,
    }}>
      {pct}% confident
    </span>
  );
}

function EmailCard({ item, onApprove, onReject, loading }) {
  const meta = INTENT_META[item.intent] || INTENT_META.fyi;
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{
      background: "#fff", borderRadius: 14,
      border: "1px solid #e5e7eb",
      boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      overflow: "hidden",
      transition: "box-shadow 0.15s",
    }}>
      {/* Intent bar */}
      <div style={{
        height: 3, background: meta.color, width: "100%",
      }} />

      <div style={{ padding: "18px 20px" }}>
        {/* Header row */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
          <span style={{ fontSize: 22, flexShrink: 0 }}>{meta.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
              <span style={{
                fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
                color: meta.color, textTransform: "uppercase",
              }}>
                {meta.label}
              </span>
              <ConfidencePill value={item.confidence} />
            </div>
            <div style={{
              fontSize: 15, fontWeight: 600, color: "#111827",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {item.subject}
            </div>
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>
              {item.from}
            </div>
          </div>
        </div>

        {/* Reasoning */}
        <div style={{
          fontSize: 13, color: "#4b5563", lineHeight: 1.6,
          background: "#f9fafb", borderRadius: 8, padding: "10px 12px",
          marginBottom: 12,
        }}>
          {item.reasoning}
        </div>

        {/* Draft reply */}
        {item.draft_reply && (
          <div style={{ marginBottom: 12 }}>
            <button
              onClick={() => setExpanded(e => !e)}
              style={{
                fontSize: 12, fontWeight: 600, color: "#6366f1",
                background: "none", border: "none", cursor: "pointer", padding: 0,
                marginBottom: 6,
              }}
            >
              {expanded ? "▼" : "▶"} Draft reply
            </button>
            {expanded && (
              <div style={{
                fontSize: 13, color: "#374151", lineHeight: 1.7,
                background: "#eef2ff", borderRadius: 8, padding: "10px 14px",
                borderLeft: "3px solid #6366f1",
                whiteSpace: "pre-wrap",
              }}>
                {item.draft_reply}
              </div>
            )}
          </div>
        )}

        {/* Meeting details */}
        {item.meeting_details && (
          <div style={{
            fontSize: 13, color: "#374151",
            background: "#f0fdf4", borderRadius: 8, padding: "10px 14px",
            borderLeft: "3px solid #10b981",
            marginBottom: 12,
          }}>
            <div style={{ fontWeight: 600, marginBottom: 4, color: "#065f46" }}>📅 Meeting details</div>
            {item.meeting_details.proposed_time && (
              <div>🕐 {item.meeting_details.proposed_time}</div>
            )}
            {item.meeting_details.topic && (
              <div>💬 {item.meeting_details.topic}</div>
            )}
            {item.meeting_details.duration_minutes && (
              <div>⏱ {item.meeting_details.duration_minutes} min</div>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => onApprove(item.email_id)}
            disabled={loading}
            style={{
              flex: 1, padding: "9px 0", borderRadius: 8,
              background: loading ? "#d1fae5" : "#10b981",
              color: "#fff", border: "none", cursor: loading ? "not-allowed" : "pointer",
              fontWeight: 700, fontSize: 14, transition: "background 0.15s",
            }}
          >
            ✅ Approve
          </button>
          <button
            onClick={() => onReject(item.email_id)}
            disabled={loading}
            style={{
              flex: 1, padding: "9px 0", borderRadius: 8,
              background: loading ? "#fee2e2" : "#f3f4f6",
              color: loading ? "#ef4444" : "#374151",
              border: "1px solid #e5e7eb", cursor: loading ? "not-allowed" : "pointer",
              fontWeight: 700, fontSize: 14, transition: "all 0.15s",
            }}
          >
            ❌ Reject
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    healthy:   { bg: "#d1fae5", color: "#065f46", label: "API connected" },
    error:     { bg: "#fee2e2", color: "#991b1b", label: "API unreachable" },
    loading:   { bg: "#f3f4f6", color: "#6b7280", label: "Connecting..." },
  };
  const s = map[status] || map.loading;
  return (
    <span style={{
      fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 99,
      background: s.bg, color: s.color,
    }}>
      ● {s.label}
    </span>
  );
}

export default function Dashboard() {
  const [pending, setPending]       = useState([]);
  const [apiStatus, setApiStatus]   = useState("loading");
  const [running, setRunning]       = useState(false);
  const [loadingId, setLoadingId]   = useState(null);
  const [toast, setToast]           = useState(null);
  const [lastRun, setLastRun]       = useState(null);
  const [runStats, setRunStats]     = useState(null);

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
    } catch {
      setApiStatus("error");
    }
  }, []);

  // Poll every 10 seconds
  useEffect(() => {
    fetchPending();
    const interval = setInterval(fetchPending, 10000);
    return () => clearInterval(interval);
  }, [fetchPending]);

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
      setLastRun(new Date());
      await fetchPending();
      showToast(`Processed ${data.emails_processed} emails — ${data.queued_for_approval || 0} queued for review`);
    } catch {
      showToast("Failed to reach the agent API", "error");
    } finally {
      setRunning(false);
    }
  };

  const handleApprove = async (emailId) => {
    setLoadingId(emailId);
    try {
      await fetch(`${API_BASE}/approve/${emailId}`, { method: "POST",
        headers: { "Content-Type": "application/json" }, body: "{}" });
      setPending(p => p.filter(i => i.email_id !== emailId));
      showToast("Action approved — Phase 4 will execute it");
    } catch {
      showToast("Approval failed", "error");
    } finally {
      setLoadingId(null);
    }
  };

  const handleReject = async (emailId) => {
    setLoadingId(emailId);
    try {
      await fetch(`${API_BASE}/reject/${emailId}`, { method: "POST" });
      setPending(p => p.filter(i => i.email_id !== emailId));
      showToast("Action rejected", "info");
    } catch {
      showToast("Rejection failed", "error");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#f9fafb",
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: toast.type === "error" ? "#ef4444" : toast.type === "info" ? "#6366f1" : "#10b981",
          color: "#fff", padding: "12px 24px", borderRadius: 10,
          fontWeight: 600, fontSize: 14, zIndex: 999,
          boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
          animation: "fadeIn 0.2s ease",
        }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #e5e7eb",
        padding: "0 24px",
      }}>
        <div style={{
          maxWidth: 720, margin: "0 auto",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 64,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 22 }}>🤖</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>
                Email Agent
              </div>
              <div style={{ fontSize: 12, color: "#9ca3af" }}>
                Approval Dashboard
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <StatusBadge status={apiStatus} />
            <button
              onClick={handleRunAgent}
              disabled={running}
              style={{
                padding: "8px 18px", borderRadius: 8,
                background: running ? "#e0e7ff" : "#6366f1",
                color: running ? "#6366f1" : "#fff",
                border: "none", cursor: running ? "not-allowed" : "pointer",
                fontWeight: 700, fontSize: 14,
                transition: "all 0.15s",
              }}
            >
              {running ? "Running..." : "▶ Run Agent"}
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 24px" }}>

        {/* Stats row */}
        {runStats && (
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12,
            marginBottom: 28,
          }}>
            {[
              { label: "Processed", value: runStats.emails_processed, color: "#6366f1" },
              { label: "Auto-executed", value: runStats.auto_executed, color: "#10b981" },
              { label: "Needs review", value: runStats.queued_for_approval || 0, color: "#f59e0b" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#fff", borderRadius: 12, padding: "16px 20px",
                border: "1px solid #e5e7eb", textAlign: "center",
              }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600, marginTop: 2 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Section header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: 16,
        }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", margin: 0 }}>
              Pending Review
              {pending.length > 0 && (
                <span style={{
                  marginLeft: 8, fontSize: 13, fontWeight: 700,
                  background: "#fef3c7", color: "#92400e",
                  padding: "2px 8px", borderRadius: 99,
                }}>
                  {pending.length}
                </span>
              )}
            </h2>
            {lastRun && (
              <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>
                Last run {lastRun.toLocaleTimeString()}
              </div>
            )}
          </div>
          <button
            onClick={fetchPending}
            style={{
              fontSize: 12, color: "#6b7280", background: "none",
              border: "1px solid #e5e7eb", borderRadius: 6,
              padding: "5px 10px", cursor: "pointer",
            }}
          >
            ↻ Refresh
          </button>
        </div>

        {/* Cards */}
        {pending.length === 0 ? (
          <div style={{
            background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb",
            padding: "48px 24px", textAlign: "center",
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✨</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#111827", marginBottom: 6 }}>
              Nothing to review
            </div>
            <div style={{ fontSize: 14, color: "#9ca3af" }}>
              Click "Run Agent" to fetch and classify your latest emails
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {pending.map(item => (
              <EmailCard
                key={item.email_id}
                item={item}
                onApprove={handleApprove}
                onReject={handleReject}
                loading={loadingId === item.email_id}
              />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
