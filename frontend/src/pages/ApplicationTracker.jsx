import { Link } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api";
import Modal from "../components/Modal";
import { formatDate, todayISO } from "../utils";

const STATUSES = ["Applied", "Online Assessment", "Interview", "Offer", "Rejected"];
const COLORS = ["#4cc9f0", "#f5b94a", "#7c5cff", "#3ddc97", "#ff5d73"];

const emptyForm = () => ({
  company: "",
  role: "",
  logo_url: "",
  package: "",
  location: "",
  date_applied: todayISO(),
  status: "Applied",
});

function Logo({ name, url }) {
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return <img className="logo" src={url} alt="" onError={() => setFailed(true)} />;
  }
  return <div className="logo logo-fallback">{name.slice(0, 2).toUpperCase()}</div>;
}

function CardBody({ app, onEdit, onDelete }) {
  return (
    <>
      <div className="card-top">
        <Logo name={app.company} url={app.logo_url} />
        <div className="card-titles">
          <strong>{app.company}</strong>
          <span>{app.role}</span>
        </div>
        {onEdit && (
          <div className="card-actions">
            <button className="icon-btn" onClick={() => onEdit(app)} aria-label="Edit">
              <Pencil size={14} />
            </button>
            <button className="icon-btn danger" onClick={() => onDelete(app)} aria-label="Delete">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="card-meta">
        <span className="package">{app.package || "—"}</span>
        <span className="location">
          <MapPin size={13} /> {app.location || "—"}
        </span>
      </div>
      <div className="card-date">Applied: {formatDate(app.date_applied)}</div>
    </>
  );
}

function DraggableCard({ app, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: app.id });
  return (
    <div
      ref={setNodeRef}
      className={`app-card ${isDragging ? "dragging" : ""}`}
      {...listeners}
      {...attributes}
    >
      <CardBody app={app} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}

function Column({ status, color, index, count, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div ref={setNodeRef} className={`column ${isOver ? "over" : ""}`}>
      <div className="column-header">
        <span className="dot" style={{ background: color }} />
        <span className="column-index">0{index + 1}</span>
        <h3>{status}</h3>
        <span className="count">{count}</span>
      </div>
      <div className="column-body">{children}</div>
    </div>
  );
}

export default function ApplicationTracker() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [formError, setFormError] = useState("");

  // Mouse needs a small drag distance, touch needs a short press,
  // so normal clicks and page scrolling still work.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  useEffect(() => {
    api
      .get("/applications")
      .then(setApps)
      .catch((e) => setPageError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDragEnd = async ({ active, over }) => {
    setActiveId(null);
    if (!over) return;
    const app = apps.find((a) => a.id === active.id);
    const newStatus = over.id;
    if (!app || app.status === newStatus) return;

    const previous = apps;
    // Optimistic update: move the card immediately...
    setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, status: newStatus } : a)));
    try {
      // ...then save it. If saving fails, put the card back.
      await api.put(`/applications/${app.id}/status`, { status: newStatus });
      setPageError("");
    } catch (err) {
      setApps(previous);
      setPageError(`Could not save the move: ${err.message}`);
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (app) => {
    const { id, ...rest } = app;
    setEditingId(id);
    setForm({ ...rest, logo_url: rest.logo_url ?? "" });
    setFormError("");
    setModalOpen(true);
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form, logo_url: form.logo_url.trim() || null };
    try {
      const saved = editingId
        ? await api.put(`/applications/${editingId}`, payload)
        : await api.post("/applications", payload);
      setApps((prev) =>
        editingId ? prev.map((a) => (a.id === editingId ? saved : a)) : [saved, ...prev]
      );
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const remove = async (app) => {
    if (!window.confirm(`Delete the ${app.company} application?`)) return;
    try {
      await api.del(`/applications/${app.id}`);
      setApps((prev) => prev.filter((a) => a.id !== app.id));
    } catch (err) {
      setPageError(err.message);
    }
  };

  const activeApp = apps.find((a) => a.id === activeId);

  return (
    <>
      <div className="page-header">
  <div>
    <h1>Application Tracker</h1>
    <p className="muted">Drag a card to a new column when its status changes.</p>
  </div>

  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
    <Link to="/resume" className="btn ghost">
      My Resume
    </Link>

    <button className="btn primary" onClick={openAdd}>
      <Plus size={16} /> Add application
    </button>
  </div>
</div>

      {pageError && <div className="error">{pageError}</div>}
      {loading && <p className="muted">Loading…</p>}

      <DndContext
        sensors={sensors}
        onDragStart={({ active }) => setActiveId(active.id)}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="board">
          {STATUSES.map((status, i) => {
            const items = apps
              .filter((a) => a.status === status)
              .sort((a, b) => b.date_applied.localeCompare(a.date_applied) || b.id - a.id);
            return (
              <Column key={status} status={status} color={COLORS[i]} index={i} count={items.length}>
                {items.length === 0 && <p className="empty small">No applications</p>}
                {items.map((app) => (
                  <DraggableCard key={app.id} app={app} onEdit={openEdit} onDelete={remove} />
                ))}
              </Column>
            );
          })}
        </div>
        <DragOverlay>
          {activeApp ? (
            <div className="app-card overlay">
              <CardBody app={activeApp} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {modalOpen && (
        <Modal title={editingId ? "Edit application" : "Add application"} onClose={() => setModalOpen(false)}>
          <form onSubmit={submit}>
            <label>Company
              <input name="company" value={form.company} onChange={onChange} required autoFocus />
            </label>
            <label>Job title
              <input name="role" value={form.role} onChange={onChange} required />
            </label>
            <div className="form-row">
              <label>Package
                <input name="package" value={form.package} onChange={onChange} placeholder="₹15 LPA" />
              </label>
              <label>Location
                <input name="location" value={form.location} onChange={onChange} placeholder="Bengaluru" />
              </label>
            </div>
            <div className="form-row">
              <label>Date applied
                <input type="date" name="date_applied" value={form.date_applied} onChange={onChange} required />
              </label>
              <label>Status
                <select name="status" value={form.status} onChange={onChange}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <label>Logo image URL (optional)
              <input name="logo_url" value={form.logo_url} onChange={onChange} placeholder="https://…" />
            </label>
            {formError && <div className="error">{formError}</div>}
            <div className="form-actions">
              <button type="button" className="btn ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn primary">{editingId ? "Save changes" : "Add"}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}