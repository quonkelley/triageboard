import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createIncident } from "../api/incidents";

export default function CreateIncident() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState(3);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await createIncident(title, severity);
      navigate("/incidents");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create incident");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ flex: 1 }}>
      <header className="page-header">
        <h1>🆕 New Incident</h1>
        <Link to="/incidents">
          <button className="secondary">← Back to List</button>
        </Link>
      </header>

      <div
        className="card"
        style={{
          maxWidth: "600px",
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          {error && <div className="error-message">{error}</div>}

          <div>
            <label htmlFor="title">Incident Title</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., API latency spike in production"
              required
              minLength={3}
              maxLength={120}
              style={{ width: "100%" }}
            />
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
                marginTop: "0.5rem",
              }}
            >
              Provide a clear, descriptive title (3-120 characters)
            </p>
          </div>

          <div>
            <label htmlFor="severity">Severity Level</label>
            <div
              style={{
                display: "flex",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              {[1, 2, 3, 4, 5].map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverity(sev)}
                  className={severity === sev ? "" : "secondary"}
                  style={{
                    width: "60px",
                    padding: "0.75rem",
                    background:
                      severity === sev
                        ? sev === 1
                          ? "var(--severity-critical)"
                          : sev === 2
                          ? "var(--severity-high)"
                          : sev === 3
                          ? "var(--severity-medium)"
                          : sev === 4
                          ? "var(--severity-low)"
                          : "var(--severity-info)"
                        : undefined,
                    color: severity === sev ? "#fff" : undefined,
                    fontWeight: 700,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {sev}
                </button>
              ))}
            </div>
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
                marginTop: "0.75rem",
              }}
            >
              {severity === 1 && "🔥 Critical - Total system outage"}
              {severity === 2 && "⚠️ High - Major feature degraded"}
              {severity === 3 && "⚡ Medium - Partial impact"}
              {severity === 4 && "📝 Low - Minor issue"}
              {severity === 5 && "ℹ️ Info - Informational only"}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "1rem",
              paddingTop: "0.5rem",
            }}
          >
            <button
              type="submit"
              className="primary"
              disabled={loading || title.length < 3}
            >
              {loading ? "Creating..." : "Create Incident"}
            </button>
            <Link to="/incidents">
              <button type="button" className="secondary">
                Cancel
              </button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

