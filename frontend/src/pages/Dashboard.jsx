
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Flame,
  FolderKanban,
  Plus,
  Trash2,
  Brain,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Modal from "../components/Modal";
import { dayOf, formatDate, monthOf } from "../utils";

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");

  // ML deadline risk prediction state
  const [riskInput, setRiskInput] = useState({
    days_remaining: 7,
    priority: 2,
    completion_percent: 50,
  });
  const [riskResult, setRiskResult] = useState(null);
  const [riskLoading, setRiskLoading] = useState(false);
  const [riskError, setRiskError] = useState("");

  useEffect(() => {
    api.get("/leads").then(setLeads).catch((e) => setPageError(e.message));
    api.get("/deadlines").then(setDeadlines).catch((e) => setPageError(e.message));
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
      } else {
        const created = await api.post("/deadlines", {
          title: form.title,
          company: form.company || "",
          due_date: form.due_date,
        });

        setDeadlines((prev) =>
          [...prev, created].sort((a, b) =>
            a.due_date.localeCompare(b.due_date)
          )
        );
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
    } catch (err) {
      setPageError(err.message);
    }
  };

  // Call the existing FastAPI ML prediction endpoint
  const predictRisk = async (e) => {
    e.preventDefault();

    setRiskLoading(true);
    setRiskError("");
    setRiskResult(null);

    try {
      const result = await api.post("/deadlines/predict-risk", {
        days_remaining: Number(riskInput.days_remaining),
        priority: Number(riskInput.priority),
        completion_percent: Number(riskInput.completion_percent),
      });

      setRiskResult(result);
    } catch (err) {
      setRiskError(err.message);
    } finally {
      setRiskLoading(false);
    }
  };

  const riskClass = riskResult?.predicted_risk?.toLowerCase();

  return (
    <>
      <section className="hero">
        <h1>Welcome back!</h1>
        <p>Keep track of your placement journey.</p>
      </section>

      {pageError && <div className="error">{pageError}</div>}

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

      {/* AI Deadline Risk Predictor */}
      <section className="panel deadline-risk-panel">
        <div className="panel-header">
          <h2>
            <Brain size={20} /> AI Deadline Risk Predictor
          </h2>
        </div>

        <p className="muted">
          Analyze your task details using our Machine Learning model
          to predict deadline risk.
        </p>

        <form onSubmit={predictRisk}>
          <label>
            Days remaining
            <input
              type="number"
              min="0"
              max="365"
              value={riskInput.days_remaining}
              onChange={(e) =>
                setRiskInput({
                  ...riskInput,
                  days_remaining: e.target.value,
                })
              }
              required
            />
          </label>

          <label>
            Task priority
            <select
              value={riskInput.priority}
              onChange={(e) =>
                setRiskInput({
                  ...riskInput,
                  priority: e.target.value,
                })
              }
            >
              <option value="1">Low</option>
              <option value="2">Medium</option>
              <option value="3">High</option>
            </select>
          </label>

          <label>
            Completion percentage
            <input
              type="number"
              min="0"
              max="100"
              value={riskInput.completion_percent}
              onChange={(e) =>
                setRiskInput({
                  ...riskInput,
                  completion_percent: e.target.value,
                })
              }
              required
            />
          </label>

          {riskError && <div className="error">{riskError}</div>}

          <button
            type="submit"
            className="btn primary"
            disabled={riskLoading}
          >
            {riskLoading ? "Analyzing..." : "Predict Deadline Risk"}
          </button>
        </form>

        {riskResult && (
          <div className={`risk-result risk-${riskClass}`}>
            <h3>Prediction Result</h3>

            <p>
              Predicted Risk:{" "}
              <strong>{riskResult.predicted_risk}</strong>
            </p>

            <p>Model: {riskResult.model}</p>

            <p>
              Test Accuracy:{" "}
              {(riskResult.model_accuracy * 100).toFixed(1)}%
            </p>
          </div>
        )}
      </section>

      <section className="panels">
        {/* Hot Leads */}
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

        {/* Upcoming Deadlines */}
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

          {deadlines.map((d) => (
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
                <span className="pill">Upcoming</span>

                <button
                  className="icon-btn danger"
                  onClick={() => removeDeadline(d.id)}
                  aria-label="Remove deadline"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Lead / Deadline Modal */}
      {modal && (
        <Modal
          title={modal === "lead" ? "Add Hot Lead" : "Add Deadline"}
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
            ) : (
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
