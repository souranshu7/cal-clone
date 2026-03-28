"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, Globe, MapPin } from "lucide-react";
import { api } from "@/lib/api";
import type { EventType, PublicSlot } from "@/lib/types";

const monthDays = [1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23, 26, 27, 28, 29, 30];

type Props = { slug: string };

export function BookingPage({ slug }: Props) {
  const [selectedDate, setSelectedDate] = useState(27);
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [slots, setSlots] = useState<PublicSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [name, setName] = useState("Alex Johnson");
  const [email, setEmail] = useState("alex@example.com");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("Loading booking page...");

  const bookingDate = useMemo(() => `2025-05-${String(selectedDate).padStart(2, "0")}`, [selectedDate]);

  useEffect(() => {
    void (async () => {
      try {
        const data = await api.getPublicEventType(slug);
        setEventType(data);
        setMessage("");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to load event");
      }
    })();
  }, [slug]);

  useEffect(() => {
    if (!eventType) return;
    void (async () => {
      try {
        const rows = await api.getPublicSlots(slug, bookingDate);
        setSlots(rows);
        setSelectedTime(rows[0]?.startTime ?? "");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to load time slots");
      }
    })();
  }, [eventType, bookingDate, slug]);

  async function confirmBooking() {
    try {
      setMessage("");
      await api.createPublicBooking({
        slug,
        bookingDate,
        startTime: selectedTime,
        bookerName: name,
        bookerEmail: email,
        timezone: eventType?.timezone ?? "Asia/Kolkata",
        notes,
      });
      setConfirmed(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to confirm booking");
    }
  }

  if (confirmed && eventType) {
    return (
      <main className="bookingShell">
        <div className="confirmCard">
          <CheckCircle2 size={46} />
          <h1>Booking confirmed</h1>
          <p>
            {eventType.title} is scheduled for May {selectedDate}, 2025 at{" "}
            {slots.find((slot) => slot.startTime === selectedTime)?.label ?? selectedTime}.
          </p>
          <Link href="/event-types" className="backButton">
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bookingShell">
      <div className="publicCard">
        <section className="publicMeta">
          <div className="hostAvatar">S</div>
          <span className="hostName">Souranshu Ch.</span>
          <h1>{eventType?.title ?? "Loading..."}</h1>
          <p>Choose a date, pick a time, and fill in your details to confirm the event.</p>
          <div className="metaRow">
            <Clock3 size={16} />
            {eventType?.durationMinutes ?? 15} min
          </div>
          <div className="metaRow">
            <MapPin size={16} />
            {eventType?.location ?? "Google Meet"}
          </div>
          <div className="metaRow">
            <Globe size={16} />
            {eventType?.timezone ?? "Asia/Kolkata"}
          </div>
          {message ? <div className="inlineMessage">{message}</div> : null}
        </section>

        <section className="calendarPanel">
          <h2>May 2025</h2>
          <div className="weekdayRow">
            {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="monthGrid">
            {monthDays.map((day) => (
              <button
                key={day}
                className={selectedDate === day ? "dayCell active" : "dayCell"}
                onClick={() => setSelectedDate(day)}
              >
                {day}
              </button>
            ))}
          </div>
        </section>

        <section className="timePanel">
          <h2>Available times</h2>
          <div className="slotList">
            {!slots.length ? <div className="emptySlot">No time slots available for this date.</div> : null}
            {slots.map((slot) => (
              <button
                key={slot.startTime}
                className={selectedTime === slot.startTime ? "slotButton active" : "slotButton"}
                onClick={() => setSelectedTime(slot.startTime)}
              >
                {slot.label}
              </button>
            ))}
          </div>
          <div className="bookingForm">
            <label>
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>
              Email
              <input value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label>
              Notes
              <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <button className="confirmButton" disabled={!selectedTime || !eventType} onClick={() => void confirmBooking()}>
              Confirm booking
            </button>
          </div>
        </section>
      </div>

      <style jsx>{`
        .bookingShell{min-height:100vh;display:grid;place-items:center;padding:24px;background:#f3f3f1}.publicCard,.confirmCard{width:min(1240px,100%);display:grid;grid-template-columns:.9fr .9fr .8fr;border-radius:28px;border:1px solid var(--border);background:#fff;box-shadow:var(--shadow);overflow:hidden}.confirmCard{grid-template-columns:1fr;max-width:560px;padding:48px;text-align:center;color:#111}.confirmCard h1{margin:18px 0 8px;font-size:42px;letter-spacing:-.06em}.confirmCard p{color:#6d6d6d;font-size:18px}.backButton,.confirmButton{display:inline-flex;justify-content:center;align-items:center;height:54px;margin-top:24px;padding:0 20px;border-radius:16px;border:0;background:#242424;color:#fff;font-size:17px;font-weight:800;cursor:pointer}.confirmButton:disabled{opacity:.5;cursor:not-allowed}.publicMeta,.calendarPanel,.timePanel{padding:36px 30px;border-right:1px solid var(--border)}.timePanel{border-right:0}.hostAvatar{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#fecaca,#93c5fd);color:#111;font-size:14px;font-weight:800}.hostName{display:inline-block;margin-top:12px;color:#6a6a6a;font-size:15px;font-weight:800}.publicMeta h1,.calendarPanel h2,.timePanel h2{margin:10px 0 14px;font-size:34px;letter-spacing:-.06em}.publicMeta p{color:#6c6c6c;line-height:1.6}.metaRow{display:flex;align-items:center;gap:10px;margin-top:18px;color:#4c5566;font-weight:800}.weekdayRow,.monthGrid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}.weekdayRow{margin-bottom:14px}.weekdayRow span{font-size:12px;color:#7b7b7b;font-weight:800}.dayCell{aspect-ratio:1;border:0;border-radius:10px;background:#f0f1f4;color:#222;font-size:16px;font-weight:800;cursor:pointer}.dayCell.active{background:#30394b;color:#fff}.slotList{display:grid;gap:10px;max-height:320px;overflow:auto}.slotButton{height:50px;border-radius:14px;border:1px solid #d8dce4;background:#f9fafb;color:#1f2937;font-weight:800;cursor:pointer}.slotButton.active{background:#2f68ff;border-color:#2f68ff;color:#fff}.bookingForm{display:grid;gap:14px;margin-top:18px}.bookingForm label{display:grid;gap:8px;font-weight:700;color:#353535}.bookingForm input,.bookingForm textarea{padding:14px;border-radius:14px;border:1px solid var(--border)}.emptySlot,.inlineMessage{color:#6b7280}@media (max-width:1100px){.publicCard{grid-template-columns:1fr}.publicMeta,.calendarPanel{border-right:0;border-bottom:1px solid var(--border)}}
      `}</style>
    </main>
  );
}
