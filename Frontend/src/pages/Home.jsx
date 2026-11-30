import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../components/StatusBadge.jsx";
import { apiRequest } from "../lib/api.js";

function formatDate(value) {
  if (!value) return "Recently";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function Home() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/applications")
      .then((items) => {
        if (active) setApplications(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const interviews = applications.filter(
    (application) => application.status === "Interview",
  ).length;
  const offers = applications.filter(
    (application) => application.status === "Offer",
  ).length;
  const recentApplications = applications.slice(0, 4);

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1>A calmer way to find your next role.</h1>
          <p className="hero-description">
            Keep your CV ready, tailor each application, and see your progress
            at a glance.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/generate">
              Tailor an application <span aria-hidden="true">→</span>
            </Link>
            <Link className="button button-quiet" to="/base-cv">
              Update my CV
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-card art-card-back" />
          <div className="art-card art-card-front">
            <span className="art-check">✓</span>
            <span className="art-line art-line-long" />
            <span className="art-line" />
            <span className="art-line art-line-short" />
            <span className="art-pill" />
          </div>
          <span className="art-star art-star-one">✳</span>
          <span className="art-star art-star-two">✦</span>
        </div>
      </section>

      <section className="stats-grid" aria-label="Application statistics">
        <article className="stat-card">
          <span className="stat-icon stat-icon-lilac">↗</span>
          <div>
            <p className="stat-label">Applications</p>
            <p className="stat-value">{loading ? "—" : applications.length}</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-peach">◷</span>
          <div>
            <p className="stat-label">Interviews</p>
            <p className="stat-value">{loading ? "—" : interviews}</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-mint">✧</span>
          <div>
            <p className="stat-label">Offers</p>
            <p className="stat-value">{loading ? "—" : offers}</p>
          </div>
        </article>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">KEEP THE MOMENTUM</p>
            <h2>Recent applications</h2>
          </div>
          <Link className="text-link" to="/tracker">
            View all <span aria-hidden="true">→</span>
          </Link>
        </div>

        {error && (
          <div className="notice notice-error" role="alert">
            Could not load applications: {error}. Check that the backend is
            running.
          </div>
        )}
        {loading ? (
          <p className="empty-state">Loading your applications…</p>
        ) : recentApplications.length ? (
          <div className="recent-list">
            {recentApplications.map((application) => (
              <Link className="recent-row" key={application.id} to="/tracker">
                <span className="company-avatar">
                  {application.company_name.slice(0, 1).toUpperCase()}
                </span>
                <span className="recent-main">
                  <strong>{application.job_title}</strong>
                  <span>{application.company_name}</span>
                </span>
                <StatusBadge status={application.status} />
                <time className="recent-date">
                  {formatDate(application.updated_at)}
                </time>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <strong>Your first application is waiting.</strong>
            <span>
              Save a tailored CV and cover letter to start tracking your
              progress.
            </span>
            <Link className="text-link" to="/generate">
              Create an application <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </section>

      <section className="tip-banner">
        <span className="tip-icon">✦</span>
        <p>
          <strong>A little preparation goes a long way.</strong>
          Keep your base CV up to date so every tailored application starts
          with your best work.
        </p>
        <Link className="text-link" to="/base-cv">
          Review CV
        </Link>
      </section>
    </div>
  );
}