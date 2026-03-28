"use client";

import { useEffect, useState } from "react";
import { CalendarDays, XCircle } from "lucide-react";
import { AdminShell } from "./admin-shell";
import { api } from "@/lib/api";
import type { Booking } from "@/lib/types";

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BookingsDashboard() {
  const [upcoming, setUpcoming] = useState<Booking[]>([]);
  const [past, setPast] = useState<Booking[]>([]);
  const [message, setMessage] = useState("Loading bookings...");

  async function load() {
    try {
      const [upcomingRows, pastRows] = await Promise.all([
        api.getBookings("upcoming"),
        api.getBookings("past"),
      ]);
      setUpcoming(upcomingRows);
      setPast(pastRows);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load bookings");
    }
  }

  useEffect(() => {
    let ignore = false;

    void (async () => {
      try {
        const [upcomingRows, pastRows] = await Promise.all([
          api.getBookings("upcoming"),
          api.getBookings("past"),
        ]);
        if (ignore) return;
        setUpcoming(upcomingRows);
        setPast(pastRows);
        setMessage("");
      } catch (error) {
        if (ignore) return;
        setMessage(error instanceof Error ? error.message : "Failed to load bookings");
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  async function cancelBooking(id: number) {
    await api.cancelBooking(id);
    await load();
  }

  return (
    <AdminShell active="bookings">
      <div className="dashboardHeader">
        <div>
          <h1>Bookings</h1>
          <p>Review upcoming and past meetings, and cancel bookings when needed.</p>
        </div>
      </div>

      {message ? <div className="inlineMessage">{message}</div> : null}

      <div className="sectionGrid">
        <section className="bookingCard">
          <div className="sectionTop">
            <h2 className="sectionHeading">Upcoming bookings</h2>
          </div>
          {!upcoming.length ? <div className="emptyState">No upcoming bookings.</div> : null}
          {upcoming.map((booking) => (
            <article key={booking.id} className="bookingRow">
              <div>
                <div className="bookingTitle">{booking.eventTitle}</div>
                <div className="bookingMeta">
                  <CalendarDays size={15} />
                  {formatDate(booking.bookingDate)} at {booking.startTime.slice(0, 5)}
                </div>
                <div className="bookingSub">{booking.bookerName} • {booking.bookerEmail}</div>
              </div>
              <div className="bookingActions">
                <span className={`statusChip ${booking.status}`}>{booking.status}</span>
                {booking.status === "confirmed" ? (
                  <button className="iconAction" onClick={() => void cancelBooking(booking.id)}>
                    <XCircle size={16} />
                    Cancel
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </section>

        <section className="bookingCard">
          <div className="sectionTop">
            <h2 className="sectionHeading">Past bookings</h2>
          </div>
          {!past.length ? <div className="emptyState">No past bookings yet.</div> : null}
          {past.map((booking) => (
            <article key={booking.id} className="bookingRow">
              <div>
                <div className="bookingTitle">{booking.eventTitle}</div>
                <div className="bookingMeta">
                  <CalendarDays size={15} />
                  {formatDate(booking.bookingDate)} at {booking.startTime.slice(0, 5)}
                </div>
                <div className="bookingSub">{booking.bookerName} • {booking.bookerEmail}</div>
              </div>
              <div className="bookingActions">
                <span className={`statusChip ${booking.status}`}>{booking.status}</span>
              </div>
            </article>
          ))}
        </section>
      </div>

      <style jsx>{`
        .sectionTop{padding:24px 24px 0}.bookingTitle{font-size:22px;font-weight:800}.bookingMeta{display:flex;align-items:center;gap:8px;margin-top:12px;color:#d1d5db;font-weight:700}.bookingSub{margin-top:8px;color:#97a0af}.bookingActions{display:flex;align-items:center;gap:12px}.iconAction{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 14px;border:1px solid #363636;border-radius:14px;background:#141414;color:#ececec;cursor:pointer}
      `}</style>
    </AdminShell>
  );
}
