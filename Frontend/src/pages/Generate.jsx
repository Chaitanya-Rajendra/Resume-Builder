import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CVEditor from "../components/CVEditor.jsx";
import { apiRequest } from "../lib/api.js";

export default function Generate() {
  const [baseCV, setBaseCV] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [documents, setDocuments] = useState(null);
  const [loadingCV, setLoadingCV] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/cv/base")
      .then((result) => {
        if (active) setBaseCV(result.content || "");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingCV(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function generateDocuments(regenerate = false) {
    setError("");
    setMessage("");
    if (!baseCV.trim()) {
      setError("Add and save your base CV before generating documents.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Paste the job description before generating documents.");
      return;
    }

    setGenerating(true);
    try {
      const payload = {
        base_cv: baseCV,
        job_description: jobDescription,
        instructions: instructions.trim() || null,
      };
      const result = await apiRequest(
        regenerate ? "/generate/regenerate" : "/generate",
        {
          method: "POST",
          body: JSON.stringify(
            regenerate
              ? {
                  ...payload,
                  current_cv: documents.tailored_cv,
                  current_cover_letter: documents.cover_letter,
                }
              : payload,
          ),
        },
      );
      setDocuments(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setGenerating(false);
    }
  }

  async function saveApplication(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!documents) return;
    if (!companyName.trim() || !jobTitle.trim()) {
      setError("Enter the company and job title before saving.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify({
          company_name: companyName.trim(),
          job_title: jobTitle.trim(),
          job_description: jobDescription,
          tailored_cv: documents.tailored_cv,
          cover_letter: documents.cover_letter,
          status: "Applied",
        }),
      });
      setMessage("Application saved to your tracker.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <p className="eyebrow">MAKE IT PERSONAL</p>
        <h1>Tailor your application</h1>
        <p>
          Match your experience to a role, then review and edit both documents
          before saving.
        </p>
      </section>

      <div className="generate-layout">
        <section className="content-card form-card">
          <div className="card-title-row">
            <span className="step-number">01</span>
            <div>
              <h2>The role</h2>
              <p>Tell us what you’re applying for.</p>
            </div>
          </div>
          {error && (
            <div className="notice notice-error" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="notice notice-success" role="status">
              {message}
            </div>
          )}
          {loadingCV && (
            <p className="muted-copy">Loading your saved base CV…</p>
          )}
          {!loadingCV && !baseCV.trim() && (
            <div className="notice notice-info">
              You haven’t saved a base CV yet.{" "}
              <Link to="/base-cv">Add your CV</Link> first.
            </div>
          )}
          <div className="field-grid">
            <label className="field">
              <span>Company</span>
              <input
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                placeholder="e.g. Northstar Studio"
                maxLength={255}
              />
            </label>
            <label className="field">
              <span>Job title</span>
              <input
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                placeholder="e.g. Product Designer"
                maxLength={255}
              />
            </label>
          </div>
          <label className="field">
            <span>Job description</span>
            <textarea
              className="large-textarea job-description"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste the job description here…"
              rows={9}
            />
          </label>
          <label className="field">
            <span>Anything to emphasize? <small>Optional</small></span>
            <textarea
              className="instructions-input"
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="e.g. Highlight my team leadership and accessibility work."
              rows={3}
            />
          </label>
          <button
            className="button button-primary button-wide"
            type="button"
            onClick={() => generateDocuments(false)}
            disabled={generating || loadingCV}
          >
            {generating ? "Creating your documents…" : "Generate documents"}
            {!generating && <span aria-hidden="true"> ✦</span>}
          </button>
        </section>

        <section className="content-card output-card">
          <div className="card-title-row">
            <span className="step-number step-number-muted">02</span>
            <div>
              <h2>Your documents</h2>
              <p>Review and adjust before you send.</p>
            </div>
          </div>
          {documents ? (
            <form className="document-form" onSubmit={saveApplication}>
              <CVEditor
                label="Tailored CV"
                value={documents.tailored_cv}
                onChange={(value) =>
                  setDocuments({ ...documents, tailored_cv: value })
                }
                placeholder="Your tailored CV will appear here."
              />
              <CVEditor
                label="Cover letter"
                value={documents.cover_letter}
                onChange={(value) =>
                  setDocuments({ ...documents, cover_letter: value })
                }
                placeholder="Your cover letter will appear here."
              />
              <button
                className="button button-secondary button-wide"
                type="button"
                onClick={() => generateDocuments(true)}
                disabled={generating}
              >
                {generating ? "Regenerating…" : "Regenerate with feedback"}
              </button>
              <button
                className="button button-primary button-wide"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save to application tracker"}
              </button>
            </form>
          ) : (
            <div className="output-placeholder">
              <span className="placeholder-sparkle">✦</span>
              <strong>Your tailored CV and cover letter will appear here.</strong>
              <span>
                Add the role details and generate your first draft. You can
                edit both documents before saving.
              </span>
            </div>
          )}
        </section>
      </div>
      <p className="disclaimer">
        AI can make mistakes. Check all dates, claims, and details for accuracy
        before using a generated document.
      </p>
    </div>
  );
}