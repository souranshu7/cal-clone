"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock3, Copy, Ellipsis, ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { AdminShell } from "./admin-shell";
import { api } from "@/lib/api";
import type { EventType } from "@/lib/types";

const initialForm = {
  title: "",
  description: "",
  slug: "",
  durationMinutes: 15,
  location: "Google Meet",
  timezone: "Asia/Kolkata",
  isActive: true,
  isHidden: false,
};

export function EventTypesDashboard() {
  const [events, setEvents] = useState<EventType[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<EventType | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [form, setForm] = useState(initialForm);

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");
      setEvents(await api.getEventTypes());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load event types");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  const filtered = useMemo(
    () => events.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
    [events, query],
  );

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setShowModal(true);
  }

  function openEdit(item: EventType) {
    setEditing(item);
    setForm({
      title: item.title,
      description: item.description,
      slug: item.slug,
      durationMinutes: item.durationMinutes,
      location: item.location,
      timezone: item.timezone,
      isActive: item.isActive,
      isHidden: item.isHidden,
    });
    setShowModal(true);
    setMenuId(null);
  }

  async function submitForm() {
    try {
      setError("");
      if (editing) {
        await api.updateEventType(editing.id, form);
      } else {
        await api.createEventType(form);
      }
      setShowModal(false);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event type");
    }
  }

  async function toggleActive(item: EventType) {
    await api.updateEventType(item.id, { ...item, isActive: !item.isActive });
    await loadEvents();
  }

  async function removeEventType(id: number) {
    await api.deleteEventType(id);
    setMenuId(null);
    await loadEvents();
  }

  async function copyLink(slug: string) {
    const base = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    await navigator.clipboard.writeText(`${base}/book/${slug}`);
  }

  return (
    <AdminShell active="event-types">
      <div className="dashboardHeader">
        <div>
          <h1>Event types</h1>
          <p>Configure different events for people to book on your calendar.</p>
        </div>
        <div className="dashboardActions">
          <label className="searchField">
            <Search size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
          </label>
          <button className="newButton" onClick={openCreate}>
            <Plus size={20} />
            New
          </button>
        </div>
      </div>

      {error ? <div className="inlineMessage">{error}</div> : null}

      <div className="eventList">
        {loading ? <div className="emptyState">Loading event types...</div> : null}
        {!loading && !filtered.length ? <div className="emptyState">No event types found.</div> : null}
        {filtered.map((item) => (
          <article key={item.id} className="eventRow">
            <div>
              <div className="eventTitle">
                {item.title}
                <span>/{item.slug}</span>
              </div>
              <div className="durationBadge">
                <Clock3 size={14} />
                {item.durationMinutes}m
              </div>
            </div>

            <div className="eventControls">
              {item.isHidden ? <span className="hiddenLabel">Hidden</span> : null}
              <button className={item.isActive ? "toggle active" : "toggle"} onClick={() => void toggleActive(item)}>
                <span />
              </button>
              <Link href={`/book/${item.slug}`} className="iconButton">
                <ExternalLink size={18} />
              </Link>
              <button className="iconButton" onClick={() => void copyLink(item.slug)}>
                <Copy size={18} />
              </button>
              <div className="menuWrap">
                <button className="iconButton" onClick={() => setMenuId(menuId === item.id ? null : item.id)}>
                  <Ellipsis size={18} />
                </button>
                {menuId === item.id ? (
                  <div className="menuCard">
                    <button onClick={() => openEdit(item)}>
                      <Pencil size={16} />
                      Edit
                    </button>
                    <button onClick={() => void removeEventType(item.id)}>
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>

      {showModal ? (
        <div className="modalBackdrop" onClick={() => setShowModal(false)}>
          <div className="modalCard" onClick={(event) => event.stopPropagation()}>
            <h2>{editing ? "Edit event type" : "Add a new event type"}</h2>
            <p>Set up event types to offer different types of meetings.</p>
            <div className="formStack">
              <label>
                <span className="fieldLabel">Title</span>
                <input className="dashboardInput" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
              </label>
              <label>
                <span className="fieldLabel">Slug</span>
                <input className="dashboardInput" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} />
              </label>
              <label>
                <span className="fieldLabel">Description</span>
                <textarea className="dashboardTextarea" rows={4} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
              </label>
              <div className="formRow">
                <label>
                  <span className="fieldLabel">Duration</span>
                  <div className="durationInput">
                    <input value={form.durationMinutes} onChange={(event) => setForm((current) => ({ ...current, durationMinutes: Number(event.target.value) || 15 }))} />
                    <span>minutes</span>
                  </div>
                </label>
                <label>
                  <span className="fieldLabel">Location</span>
                  <input className="dashboardInput" value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
                </label>
              </div>
              <div className="formRow">
                <label>
                  <span className="fieldLabel">Timezone</span>
                  <input className="dashboardInput" value={form.timezone} onChange={(event) => setForm((current) => ({ ...current, timezone: event.target.value }))} />
                </label>
                <label className="checkboxField">
                  <span className="fieldLabel">Visibility</span>
                  <div className="checkboxRow">
                    <label><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} />Active</label>
                    <label><input type="checkbox" checked={form.isHidden} onChange={(event) => setForm((current) => ({ ...current, isHidden: event.target.checked }))} />Hidden</label>
                  </div>
                </label>
              </div>
            </div>
            <div className="modalFooter">
              <button className="ghostButton" onClick={() => setShowModal(false)}>Close</button>
              <button className="solidButton" onClick={() => void submitForm()}>{editing ? "Save changes" : "Continue"}</button>
            </div>
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .eventTitle{font-size:24px;font-weight:800}.eventTitle span{margin-left:8px;color:#91a0ba;font-size:18px;font-weight:600}.eventControls{display:flex;align-items:center;gap:0}.hiddenLabel{margin-right:16px;color:#b1b1b1;font-size:18px}.toggle{width:64px;height:50px;border:1px solid #363636;border-radius:18px 0 0 18px;padding:6px;background:#141414;cursor:pointer}.toggle span{display:block;width:24px;height:24px;border-radius:50%;background:#5a5a5a;transition:transform .2s ease,background .2s ease}.toggle.active span{transform:translateX(26px);background:#fff}.menuWrap{position:relative}.menuCard{position:absolute;top:58px;right:0;display:grid;min-width:150px;padding:8px;border:1px solid #2d2d2d;border-radius:14px;background:#171717;box-shadow:0 18px 32px rgba(0,0,0,.32)}.menuCard button{display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;border-radius:10px;background:transparent;color:#ededed;cursor:pointer}.menuCard button:hover{background:#222}.checkboxField{display:grid}.checkboxRow{display:flex;gap:18px;min-height:52px;align-items:center;padding:0 4px;color:#e5e5e5}.checkboxRow label{display:flex;align-items:center;gap:8px}
      `}</style>
    </AdminShell>
  );
}
