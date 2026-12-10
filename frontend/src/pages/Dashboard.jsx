
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarDays,
  FileText,
  Flame,
  FolderKanban,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Modal from "../components/Modal";
import { dayOf, formatDate, monthOf } from "../utils";

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [deadlineRisks, setDeadlineRisks] = useState({});
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");

  // Automatically get ML risk predictions for deadlines.
  const loadDeadlineRisks = async (items) => {
    const results = {};

    await Promise.all(
      items.map(async (d) => {
        try {
          const days = Math.max(
            0,
            Math.ceil(
              (new Date(d.due_date) - new Date()) /
                (1000 * 60 * 60 * 24)
            )
          );

          const result = await api.post("/deadlines/predict-risk", {
            days_remaining: Math.min(days, 365),
            priority: 2,
            completion_percent: 50,
          });

          results[d.id] = result.predicted_risk;
        } catch {
          results[d.id] = "Unavailable";
        }
      })
    );

    setDeadlineRisks((prev) => ({ ...prev, ...results }));
  };

  useEffect(() => {
    api.get("/leads")
      .then(setLeads)
      .catch((e) => setPageError(e.message));

    api.get("/deadlines")
      .then((items) => {
        setDeadlines(items);
        loadDeadlineRisks(items);
      })
      .catch((e) => setPageError(e.message));

    api.get("/certifications")
      .then(setCertifications)
      .catch((e) => setPageError(e.message));
  }, []);

  const openModal = (type) => {
    setForm({});
    setFormError("");
    setModal(type);
  };

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();

    try {
      if (modal === "lead") {
        const created = await api.post("/leads", {
          company: form.company,
          role: form.role,
          deadline: form.deadline || null,
        });

        setLeads((prev) => [...prev, created]);
      } else if (modal === "deadline") {
        const created = await api.post("/deadlines", {
          title: form.title,
          company: form.company || "",
          due_date: form.due_date,
        });

        const updated = [...deadlines, created].sort((a, b) =>
          a.due_date.localeCompare(b.due_date)
        );

        setDeadlines(updated);
        loadDeadlineRisks([created]);
      } else if (modal === "certification") {
        const created = await api.post("/certifications", {
          name: form.name,
          organization: form.organization || "",
          certificate_url: form.certificate_url || "",
        });

        setCertifications((prev) => [...prev, created]);
      }

      setModal(null);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const removeLead = async (id) => {
    try {
      await api.del(`/leads/${id}`);
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setPageError(err.message);
    }
  };

  const removeDeadline = async (id) => {
    try {
      await api.del(`/deadlines/${id}`);
      setDeadlines((prev) => prev.filter((d) => d.id !== id));

      setDeadlineRisks((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    } catch (err) {
      setPageError(err.message);
    }
  };

  const removeCertification = async (id) => {
    try {
      await api.del(`/certifications/${id}`);
      setCertifications((prev) =>
        prev.filter((cert) => cert.id !== id)
      );
    } catch (err) {
      setPageError(err.message);
    }
  };

  const getRiskClass = (risk) => {
    if (risk === "High") return "risk-high";
    if (risk === "Medium") return "risk-medium";
    if (risk === "Low") return "risk-low";
    return "";
  };

  return (
    <>
      <section className="hero">
        <h1>Welcome back!</h1>
        <p>Keep track of your placement journey.</p>
      </section>

      {pageError && <div className="error">{pageError}</div>}

      {/* Main navigation cards */}
      <section className="nav-cards">
        <Link to="/applications" className="nav-card">
          <div className="nav-icon">
            <Briefcase size={26} />
          </div>
          <div>
            <h2>Application Tracker</h2>
            <p>
              Move applications across Applied, OA, Interview, Offer and Rejected.
            </p>
          </div>
          <ArrowRight className="nav-arrow" size={22} />
        </Link>

        <Link to="/projects" className="nav-card">
          <div className="nav-icon">
            <FolderKanban size={26} />
          </div>
          <div>
            <h2>Project Tracker</h2>
            <p>Keep your GitHub links and tech stacks in one place.</p>
          </div>
          <ArrowRight className="nav-arrow" size={22} />
        </Link>
      </section>

      {/* Hot Leads and Upcoming Deadlines */}
      <section className="panels">
        <div className="panel">
          <div className="panel-header">
            <h2>
              <Flame size={18} /> Hot Leads
            </h2>

            <button
              className="icon-btn accent"
              onClick={() => openModal("lead")}
              aria-label="Add lead"
            >
              <Plus size={18} />
            </button>
          </div>

          {leads.length === 0 && (
            <p className="empty">
              No saved opportunities yet. Click + to add one.
            </p>
          )}

          {leads.map((lead) => (
            <div className="list-item" key={lead.id}>
              <div>
                <strong>{lead.company}</strong>
                <span className="muted">{lead.role}</span>
              </div>

              <div className="item-right">
                {lead.deadline && (
                  <span className="pill">
                    Due {formatDate(lead.deadline)}
                  </span>
                )}

                <button
                  className="icon-btn danger"
                  onClick={() => removeLead(lead.id)}
                  aria-label="Remove lead"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Upcoming Deadlines with ML risk labels */}
        <div className="panel">
          <div className="panel-header">
            <h2>
              <CalendarDays size={18} /> Upcoming Deadlines
            </h2>

            <button
              className="icon-btn accent"
              onClick={() => openModal("deadline")}
              aria-label="Add deadline"
            >
              <Plus size={18} />
            </button>
          </div>

          {deadlines.length === 0 && (
            <p className="empty">
              Nothing coming up. Click + to add a date.
            </p>
          )}

          {deadlines.map((d) => {
            const risk = deadlineRisks[d.id];

            return (
              <div className="list-item" key={d.id}>
                <div className="date-box">
                  <strong>{dayOf(d.due_date)}</strong>
                  <span>{monthOf(d.due_date)}</span>
                </div>

                <div className="grow">
                  <strong>{d.title}</strong>
                  {d.company && (
                    <span className="muted">{d.company}</span>
                  )}
                </div>

                <div className="item-right">
                  <span className={`pill ${getRiskClass(risk)}`}>
                    {risk
                      ? risk === "Unavailable"
                        ? "Unavailable"
                        : `${risk} Risk`
                      : "Analyzing..."}
                  </span>

                  <button
                    className="icon-btn danger"
                    onClick={() => removeDeadline(d.id)}
                    aria-label="Remove deadline"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Certification Tracker */}
      <section className="panels">
        <div className="panel">
          <div className="panel-header">
            <h2>
              <Award size={18} /> Certification Tracker
            </h2>

            <button
              className="icon-btn accent"
              onClick={() => openModal("certification")}
              aria-label="Add certification"
            >
              <Plus size={18} />
            </button>
          </div>

          {certifications.length === 0 && (
            <p className="empty">
              No certifications added yet. Click + to add one.
            </p>
          )}

          {certifications.map((cert) => (
            <div className="list-item" key={cert.id}>
              <div>
                <strong>{cert.name}</strong>

                {cert.organization && (
                  <span className="muted">{cert.organization}</span>
                )}

                {cert.certificate_url && (
                  <a
                    href={cert.certificate_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Certificate
                  </a>
                )}
              </div>

              <div className="item-right">
                <button
                  className="icon-btn danger"
                  onClick={() => removeCertification(cert.id)}
                  aria-label="Remove certification"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Functional My Resume card on the main Dashboard */}
      <section className="panels">
        <div className="panel">
          <div className="panel-header">
            <h2>
              <FileText size={18} /> My Resume
            </h2>
          </div>

          <p className="muted">
            Build and manage your professional resume using your
            personal details, saved projects and certifications.
          </p>

          <p className="muted">
            Your projects and certifications are automatically
            included in your resume.
          </p>

          <div style={{ marginTop: "16px" }}>
            <Link to="/resume" className="btn primary">
              Open My Resume <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Add Lead / Deadline / Certification Modal */}
      {modal && (
        <Modal
          title={
            modal === "lead"
              ? "Add Hot Lead"
              : modal === "deadline"
                ? "Add Deadline"
                : "Add Certification"
          }
          onClose={() => setModal(null)}
        >
          <form onSubmit={submit}>
            {modal === "lead" ? (
              <>
                <label>
                  Company
                  <input
                    name="company"
                    value={form.company || ""}
                    onChange={onChange}
                    required
                    autoFocus
                  />
                </label>

                <label>
                  Job role
                  <input
                    name="role"
                    value={form.role || ""}
                    onChange={onChange}
                    required
                  />
                </label>

                <label>
                  Deadline (optional)
                  <input
                    type="date"
                    name="deadline"
                    value={form.deadline || ""}
                    onChange={onChange}
                  />
                </label>
              </>
            ) : modal === "deadline" ? (
              <>
                <label>
                  Title
                  <input
                    name="title"
                    value={form.title || ""}
                    onChange={onChange}
                    required
                    autoFocus
                  />
                </label>

                <label>
                  Company (optional)
                  <input
                    name="company"
                    value={form.company || ""}
                    onChange={onChange}
                  />
                </label>

                <label>
                  Date
                  <input
                    type="date"
                    name="due_date"
                    value={form.due_date || ""}
                    onChange={onChange}
                    required
                  />
                </label>
              </>
            ) : (
              <>
                <label>
                  Certification Name
                  <input
                    name="name"
                    value={form.name || ""}
                    onChange={onChange}
                    required
                    autoFocus
                    placeholder="e.g. AWS Cloud Practitioner"
                  />
                </label>

                <label>
                  Issuing Organization (optional)
                  <input
                    name="organization"
                    value={form.organization || ""}
                    onChange={onChange}
                    placeholder="e.g. Amazon Web Services"
                  />
                </label>

                <label>
                  Certificate URL (optional)
                  <input
                    type="url"
                    name="certificate_url"
                    value={form.certificate_url || ""}
                    onChange={onChange}
                    placeholder="https://..."
                  />
                </label>
              </>
            )}

            {formError && <div className="error">{formError}</div>}

            <div className="form-actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button type="submit" className="btn primary">
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
