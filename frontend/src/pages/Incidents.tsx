import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listIncidents, patchIncident, Incident } from "../api/incidents";
import { logout } from "../api/auth";

const STATUS_OPTIONS: Incident["status"][] = [
  "open",
  "in_progress",
  "resolved",
];

export default function Incidents() {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filter, setFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadIncidents() {
    try {
      setLoading(true);
      const data = await listIncidents(filter || undefined);
      setIncidents(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
  }, [filter]);

  async function handleStatusChange(id: string, status: Incident["status"]) {
    try {
      const updated = await patchIncident(id, status);
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === id ? updated : inc))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="container" style={{ flex: 1 }}>
      <header className="page-header">
        <h1>🚨 Incident Dashboard</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <Link to="/incidents/new">
            <button className="primary">+ New Incident</button>
          </Link>
          <button className="secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div
        style={{
          marginBottom: "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <label
          style={{
            margin: 0,
            minWidth: "fit-content",
          }}
        >
          Filter by status:
        </label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ minWidth: "160px" }}
        >
          <option value="">All</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>
          Loading incidents...
        </p>
      ) : incidents.length === 0 ? (
        <div
          className="card"
          style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}
        >
          <p>No incidents found</p>
          <Link to="/incidents/new" style={{ marginTop: "1rem", display: "inline-block" }}>
            Create your first incident
          </Link>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "var(--bg-elevated)",
                  textAlign: "left",
                }}
              >
                <th style={{ padding: "1rem", fontWeight: 600 }}>Severity</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Title</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Status</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Created</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr
                  key={inc.id}
                  style={{
                    borderTop: "1px solid var(--border-color)",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-elevated)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <td style={{ padding: "1rem" }}>
                    <span className={`severity-badge sev-${inc.severity}`}>
                      {inc.severity}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "1rem",
                      fontWeight: 500,
                      maxWidth: "300px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {inc.title}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <span className={`badge ${inc.status}`}>
                      {inc.status.replace("_", " ")}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "1rem",
                      color: "var(--text-secondary)",
                      fontSize: "0.9rem",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    {formatDate(inc.created_at)}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <select
                      value={inc.status}
                      onChange={(e) =>
                        handleStatusChange(
                          inc.id,
                          e.target.value as Incident["status"]
                        )
                      }
                      style={{
                        padding: "0.5rem",
                        fontSize: "0.85rem",
                      }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

