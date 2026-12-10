
import { useEffect, useState } from "react";
import { api } from "../api";

const emptyProfile = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  linkedin_url: "",
  github_url: "",
  summary: "",
  education: "",
  skills: "",
};

export default function Resume() {
  const [profile, setProfile] = useState(emptyProfile);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/resume")
      .then((data) => {
        if (data.profile) {
          setProfile({ ...emptyProfile, ...data.profile });
        }
        setProjects(data.projects || []);
        setCertifications(data.certifications || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const saved = await api.put("/resume/profile", profile);
      setProfile({ ...emptyProfile, ...saved });
      setMessage("Your resume details have been saved!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading your resume...</p>;
  }

  return (
    <div className="resume-page">
      <style>{`
        .resume-page {
          display: grid;
          grid-template-columns: minmax(280px, 0.9fr) minmax(320px, 1.1fr);
          gap: 24px;
          align-items: start;
          padding-bottom: 40px;
        }
        .resume-form, .resume-preview {
          background: var(--card, #fff);
          border: 1px solid var(--border, #e5e7eb);
          border-radius: 14px;
          padding: 22px;
          min-width: 0;
        }
        .resume-form h2, .resume-preview h2 {
          margin-top: 0;
        }
        .resume-form label {
          display: block;
          margin: 14px 0;
          font-weight: 600;
        }
        .resume-form input, .resume-form textarea {
          display: block;
          width: 100%;
          box-sizing: border-box;
          margin-top: 6px;
          padding: 10px;
          border: 1px solid var(--border, #d1d5db);
          border-radius: 8px;
          font: inherit;
        }
        .resume-form textarea {
          min-height: 80px;
          resize: vertical;
        }
        .resume-preview {
          background: white;
          color: #222;
        }
        .resume-preview h1 {
          margin: 0 0 8px;
          font-size: 26px;
        }
        .resume-preview h3 {
          border-bottom: 1px solid #bbb;
          padding-bottom: 5px;
          margin-bottom: 10px;
        }
        .resume-section {
          margin-top: 22px;
        }
        .resume-contact, .resume-muted {
          color: #555;
          font-size: 13px;
          overflow-wrap: anywhere;
        }
        .resume-preview a {
          color: #2456a6;
          overflow-wrap: anywhere;
        }
        .resume-item {
          margin: 12px 0;
        }
        .resume-item p {
          margin: 4px 0;
          font-size: 14px;
        }
        .resume-project-description {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          line-height: 1.5;
        }
        .resume-project-tech {
          font-style: italic;
        }
        .resume-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .resume-status {
          margin: 12px 0;
        }
        @media (max-width: 800px) {
          .resume-page {
            grid-template-columns: 1fr;
          }
        }
        @media print {
          body * {
            visibility: hidden !important;
          }
          .resume-preview, .resume-preview * {
            visibility: visible !important;
          }
          .resume-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
            box-shadow: none;
            padding: 0;
          }
          .resume-preview a {
            color: #222;
            text-decoration: none;
          }
          @page {
            margin: 18mm;
          }
        }
      `}</style>

      <section>
        <h1>My Resume</h1>
        <p className="muted">
          Add your details and build a resume using your saved projects
          and certifications.
        </p>

        {error && <div className="error">{error}</div>}
        {message && <p className="resume-status">{message}</p>}

        <form className="resume-form" onSubmit={saveProfile}>
          <h2>Personal Details</h2>

          <label>
            Full Name
            <input name="full_name" value={profile.full_name} onChange={handleChange} placeholder="Your full name" />
          </label>

          <label>
            Email
            <input name="email" type="email" value={profile.email} onChange={handleChange} placeholder="you@example.com" />
          </label>

          <label>
            Phone
            <input name="phone" value={profile.phone} onChange={handleChange} placeholder="Phone number" />
          </label>

          <label>
            Location
            <input name="location" value={profile.location} onChange={handleChange} placeholder="City, Country" />
          </label>

          <label>
            LinkedIn URL
            <input name="linkedin_url" value={profile.linkedin_url} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
          </label>

          <label>
            GitHub URL
            <input name="github_url" value={profile.github_url} onChange={handleChange} placeholder="https://github.com/..." />
          </label>

          <label>
            Professional Summary
            <textarea name="summary" value={profile.summary} onChange={handleChange} placeholder="Write a short professional summary..." />
          </label>

          <label>
            Education
            <textarea name="education" value={profile.education} onChange={handleChange} placeholder="Degree, college, graduation year, CGPA..." />
          </label>

          <label>
            Skills
            <textarea name="skills" value={profile.skills} onChange={handleChange} placeholder="Python, SQL, Machine Learning, Power BI..." />
          </label>

          <button className="btn primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Details"}
          </button>
        </form>
      </section>

      <section>
        <div className="resume-actions">
          <button className="btn primary" type="button" onClick={() => window.print()}>
            Download / Print PDF
          </button>
        </div>

        <div className="resume-preview">
          <h1>{profile.full_name || "Your Name"}</h1>

          <div className="resume-contact">
            {[profile.email, profile.phone, profile.location]
              .filter(Boolean)
              .join(" | ")}
          </div>

          <div className="resume-contact">
            {profile.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            )}
            {profile.linkedin_url && profile.github_url ? " | " : ""}
            {profile.github_url && (
              <a href={profile.github_url} target="_blank" rel="noreferrer">
                GitHub
              </a>
            )}
          </div>

          {profile.summary && (
            <div className="resume-section">
              <h3>Professional Summary</h3>
              <p>{profile.summary}</p>
            </div>
          )}

          {profile.education && (
            <div className="resume-section">
              <h3>Education</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>{profile.education}</p>
            </div>
          )}

          {profile.skills && (
            <div className="resume-section">
              <h3>Technical Skills</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>{profile.skills}</p>
            </div>
          )}

          <div className="resume-section">
            <h3>Projects</h3>
            {projects.length === 0 ? (
              <p className="resume-muted">Projects added in Project Tracker will appear here.</p>
            ) : (
              projects.map((project) => (
                <div className="resume-item" key={project.id}>
                  <strong>{project.title}</strong>

                  {project.description && (
                    <p className="resume-project-description">
                      {project.description}
                    </p>
                  )}

                  {(project.tech_stack || []).length > 0 && (
                    <p className="resume-project-tech">
                      {(project.tech_stack || []).join(", ")}
                    </p>
                  )}

                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noreferrer">
                      GitHub Repository
                    </a>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="resume-section">
            <h3>Certifications</h3>
            {certifications.length === 0 ? (
              <p className="resume-muted">Certifications added in Certification Tracker will appear here.</p>
            ) : (
              certifications.map((cert) => (
                <div className="resume-item" key={cert.id}>
                  <strong>{cert.name}</strong>
                  {cert.organization && <p>{cert.organization}</p>}
                  {cert.certificate_url && (
                    <a href={cert.certificate_url} target="_blank" rel="noreferrer">
                      View Certificate
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
