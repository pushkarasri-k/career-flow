
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api";
import Modal from "../components/Modal";

const emptyForm = {
  title: "",
  description: "",
  github_url: "",
  tech: "",
};

const displayUrl = (url) => url.replace(/^https?:\/\//, "");

export default function ProjectTracker() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    api
      .get("/projects")
      .then(setProjects)
      .catch((e) => setPageError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description || "",
      github_url: p.github_url,
      tech: p.tech_stack.join(", "),
    });
    setFormError("");
    setModalOpen(true);
  };

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();

    const tech_stack = form.tech
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (tech_stack.length === 0) {
      setFormError("Add at least one technology.");
      return;
    }

    const payload = {
      title: form.title,
      description: form.description,
      github_url: form.github_url,
      tech_stack,
    };

    try {
      const saved = editingId
        ? await api.put(`/projects/${editingId}`, payload)
        : await api.post("/projects", payload);

      setProjects((prev) =>
        editingId
          ? prev.map((p) => (p.id === editingId ? saved : p))
          : [saved, ...prev]
      );

      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;

    try {
      await api.del(`/projects/${p.id}`);
      setProjects((prev) => prev.filter((x) => x.id !== p.id));
    } catch (err) {
      setPageError(err.message);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Project Tracker</h1>
          <p className="muted">Your projects, repositories and tech stacks.</p>
        </div>

        <button className="btn primary" onClick={openAdd}>
          <Plus size={16} /> Add project
        </button>
      </div>

      {pageError && <div className="error">{pageError}</div>}
      {loading && <p className="muted">Loading…</p>}

      {!loading && projects.length === 0 && (
        <p className="empty">No projects yet. Add your first one.</p>
      )}

      <div className="project-list">
        {projects.map((p) => (
          <div className="project-row" key={p.id}>
            <div className="project-main">
              <h3>{p.title}</h3>

              {p.description && (
                <p className="muted">{p.description}</p>
              )}

              <a href={p.github_url} target="_blank" rel="noopener noreferrer">
                {displayUrl(p.github_url)} <ExternalLink size={13} />
              </a>
            </div>

            <div className="badges">
              {p.tech_stack.map((t) => (
                <span className="badge" key={t}>{t}</span>
              ))}
            </div>

            <div className="row-actions">
              <button className="icon-btn" onClick={() => openEdit(p)} aria-label="Edit">
                <Pencil size={16} />
              </button>

              <button className="icon-btn danger" onClick={() => remove(p)} aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <Modal
          title={editingId ? "Edit project" : "Add project"}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={submit}>
            <label>
              Project title
              <input
                name="title"
                value={form.title}
                onChange={onChange}
                required
                autoFocus
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={onChange}
                placeholder="Describe your project..."
                rows={4}
              />
            </label>

            <label>
              GitHub repository URL
              <input
                type="url"
                name="github_url"
                value={form.github_url}
                onChange={onChange}
                placeholder="https://github.com/you/project"
                required
              />
            </label>

            <label>
              Tech stack (comma separated)
              <input
                name="tech"
                value={form.tech}
                onChange={onChange}
                placeholder="Python, FastAPI, React"
                required
              />
            </label>

            {formError && <div className="error">{formError}</div>}

            <div className="form-actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>

              <button type="submit" className="btn primary">
                {editingId ? "Save changes" : "Add"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
