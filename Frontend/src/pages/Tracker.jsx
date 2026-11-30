import { useCallback, useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge.jsx";
import { apiRequest, downloadFile } from "../lib/api.js";

const statuses = ["Applied", "Interview", "Offer", "Rejected"];

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function Tracker() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState("All");

  const loadApplications = useCallback(async () => {
    setError("");
    try {
      const items = await apiRequest("/applications");
      setApplications(items);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  async function updateStatus(application, status) {
    setError("");
    setBusyId(application.id);
    try {
      const updated = await apiRequest(
        `/applications/${application.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      setApplications((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function removeApplication(application) {
    if (
      !window.confirm(
        `Delete the ${application.job_title} application at ${application.company_name}?`,
      )
    ) {
      return;
    }

    setError("");
    setBusyId(application.id);
    try {
      await apiRequest(`/applications/${application.id}`, {
        method: "DELETE",
      });
      setApplications((current) =>
        current.filter((item) => item.id !== application.id),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function savePDF(application) {
    setError("");
    setBusyId(application.id);
    try {
      const filename = `${application.company_name}-${application.job_title}`
        .replace(/[<>:"/\\|?*]+/g, "-")
        .trim();
      await downloadFile(
        `/applications/${application.id}/pdf`,
        `${filename || "application"}.pdf`,
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  const visibleApplications =
    filter === "All"
      ? applications
      : applications.filter((application) => application.status === filter);

  return (
    <div className="page-stack">
      <section className="page-heading tracker-heading">
        <div>
          <p className="eyebrow">ONE STEP AT A TIME</p>
          <h1>Application tracker</h1>
          <p>Every application has a story. Keep yours moving forward.</p>
        </div>
        <div className="tracker-total">
          <strong>{applications.length}</strong>
          <span>total applications</span>
        </div>
      </section>

      <section className="content-card">
        <div className="tracker-toolbar">
          <div className="filter-tabs" role="group" aria-label="Filter by status">
            {["All", ...statuses].map((status) => (
              <button
                className={`filter-tab${filter === status ? " filter-tab-active" : ""}`}
                key={status}
                type="button"
                onClick={() => setFilter(status)}
              >
                {status}
                {status === "All" && (
                  <span className="filter-count">{applications.length}</span>
                )}
              </button>
            ))}
          </div>
          <button
            className="button button-quiet button-small"
            type="button"
            onClick={loadApplications}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="notice notice-error" role="alert">
            {error}
          </div>
        )}
        {loading ? (
          <p className="empty-state">Loading applications…</p>
        ) : visibleApplications.length ? (
          <div className="application-list">
            {visibleApplications.map((application) => (
              <article className="application-card" key={application.id}>
                <div className="application-card-heading">
                  <span className="company-avatar">
                    {application.company_name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="application-title">
                    <h2>{application.job_title}</h2>
                    <p>{application.company_name}</p>
                  </div>
                  <StatusBadge status={application.status} />
                </div>
                <div className="application-meta">
                  <span>Added {formatDate(application.created_at)}</span>
                  <label className="status-control">
                    <span>Update status</span>
                    <select
                      value={application.status}
                      disabled={busyId === application.id}
                      onChange={(event) =>
                        updateStatus(application, event.target.value)
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="application-actions">
                  <button
                    className="button button-secondary button-small"
                    type="button"
                    onClick={() => savePDF(application)}
                    disabled={busyId === application.id}
                  >
                    Download PDF
                  </button>
                  <button
                    className="button button-danger button-small"
                    type="button"
                    onClick={() => removeApplication(application)}
                    disabled={busyId === application.id}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <strong>
              {filter === "All"
                ? "No applications yet."
                : `No ${filter.toLowerCase()} applications.`}
            </strong>
            <span>
              {filter === "All"
                ? "Generate and save a tailored application to see it here."
                : "Applications with this status will show up here."}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}