import { useEffect, useState } from "react";
import CVEditor from "../components/CVEditor.jsx";
import { apiRequest } from "../lib/api.js";

export default function BaseCV() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/cv/base")
      .then((result) => {
        if (active) setContent(result.content || "");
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

  async function saveCV(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!content.trim()) {
      setError("Add your CV content before saving.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/cv/base", {
        method: "PUT",
        body: JSON.stringify({ content }),
      });
      setMessage("Your base CV is saved.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack narrow-page">
      <section className="page-heading">
        <p className="eyebrow">YOUR FOUNDATION</p>
        <h1>My base CV</h1>
        <p>
          Keep your experience and achievements here. We use this as the
          starting point when tailoring an application.
        </p>
      </section>

      <form className="content-card form-card" onSubmit={saveCV}>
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
        <CVEditor
          label="CV content"
          value={content}
          onChange={setContent}
          placeholder="Paste your CV here — include your experience, education, skills, and achievements."
        />
        <div className="form-footer">
          <span className="muted-copy">
            {loading ? "Loading saved CV…" : `${content.length} characters`}
          </span>
          <button
            className="button button-primary"
            type="submit"
            disabled={saving || loading}
          >
            {saving ? "Saving…" : "Save base CV"}
          </button>
        </div>
      </form>

      <aside className="tip-banner">
        <span className="tip-icon">✦</span>
        <p>
          <strong>Tip: focus on facts and outcomes.</strong>
          Add measurable results where you can. Review every AI-generated
          document before sending it.
        </p>
      </aside>
    </div>
  );
}