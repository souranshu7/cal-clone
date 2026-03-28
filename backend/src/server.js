import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { pool, query, withTransaction } from "./db.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const DEFAULT_USER_ID = 1;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:3000"],
  }),
);
app.use(express.json());

function mapEventType(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    slug: row.slug,
    durationMinutes: row.duration_minutes,
    location: row.location,
    timezone: row.timezone,
    isActive: Boolean(row.is_active),
    isHidden: Boolean(row.is_hidden),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBooking(row) {
  return {
    id: row.id,
    eventTypeId: row.event_type_id,
    eventTitle: row.event_title,
    slug: row.slug,
    bookerName: row.booker_name,
    bookerEmail: row.booker_email,
    bookingDate: row.booking_date,
    startTime: row.start_time,
    endTime: row.end_time,
    timezone: row.timezone,
    status: row.status,
    notes: row.notes ?? "",
    createdAt: row.created_at,
  };
}

function buildSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseTimeToMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTimeString(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mins = String(minutes % 60).padStart(2, "0");
  return `${hours}:${mins}:00`;
}

async function ensureUniqueSlug(connection, slug, excludeId) {
  const rows = await connection.execute(
    `SELECT id FROM event_types WHERE slug = ? ${excludeId ? "AND id <> ?" : ""} LIMIT 1`,
    excludeId ? [slug, excludeId] : [slug],
  );
  return rows[0].length === 0;
}

async function getSlotsForDate(eventTypeId, date) {
  const [eventRows] = await pool.execute(
    "SELECT id, duration_minutes, timezone FROM event_types WHERE id = ? LIMIT 1",
    [eventTypeId],
  );

  if (!eventRows.length) return [];

  const eventType = eventRows[0];
  const dayOfWeek = new Date(`${date}T12:00:00`).getDay();

  const [availabilityRows] = await pool.execute(
    "SELECT start_time, end_time FROM availability_rules WHERE user_id = ? AND day_of_week = ? AND is_active = 1",
    [DEFAULT_USER_ID, dayOfWeek],
  );

  if (!availabilityRows.length) return [];

  const [bookingRows] = await pool.execute(
    "SELECT start_time FROM bookings WHERE event_type_id = ? AND booking_date = ? AND status = 'confirmed'",
    [eventTypeId, date],
  );

  const booked = new Set(bookingRows.map((row) => row.start_time));
  const slots = [];

  for (const rule of availabilityRows) {
    let current = parseTimeToMinutes(String(rule.start_time).slice(0, 5));
    const end = parseTimeToMinutes(String(rule.end_time).slice(0, 5));
    while (current + eventType.duration_minutes <= end) {
      const startTime = toTimeString(current);
      const endTime = toTimeString(current + eventType.duration_minutes);
      if (!booked.has(startTime)) {
        slots.push({
          startTime,
          endTime,
          timezone: eventType.timezone,
          label: new Date(`2025-05-01T${startTime}`).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      }
      current += eventType.duration_minutes;
    }
  }

  return slots;
}

app.get("/health", async (_req, res) => {
  try {
    await query("SELECT 1");
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: "Database unavailable" });
  }
});

app.get("/api/event-types", async (_req, res) => {
  const rows = await query(
    "SELECT * FROM event_types WHERE user_id = ? ORDER BY created_at DESC",
    [DEFAULT_USER_ID],
  );
  res.json(rows.map(mapEventType));
});

app.post("/api/event-types", async (req, res) => {
  const title = String(req.body.title ?? "").trim();
  if (!title) return res.status(400).json({ error: "Title is required" });

  const slug = buildSlug(String(req.body.slug ?? title));
  const description = String(req.body.description ?? "").trim();
  const durationMinutes = Number(req.body.durationMinutes ?? 15);
  const location = String(req.body.location ?? "Google Meet").trim() || "Google Meet";
  const timezone = String(req.body.timezone ?? "Asia/Kolkata").trim() || "Asia/Kolkata";

  try {
    const event = await withTransaction(async (connection) => {
      const unique = await ensureUniqueSlug(connection, slug);
      if (!unique) {
        throw new Error("Slug already exists");
      }

      const [result] = await connection.execute(
        `INSERT INTO event_types (user_id, title, description, slug, duration_minutes, location, timezone, is_active, is_hidden)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)`,
        [DEFAULT_USER_ID, title, description, slug, durationMinutes, location, timezone],
      );

      const [rows] = await connection.execute("SELECT * FROM event_types WHERE id = ?", [result.insertId]);
      return rows[0];
    });

    res.status(201).json(mapEventType(event));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/event-types/:id", async (req, res) => {
  const eventTypeId = Number(req.params.id);
  const title = String(req.body.title ?? "").trim();
  if (!title) return res.status(400).json({ error: "Title is required" });

  const slug = buildSlug(String(req.body.slug ?? title));
  const description = String(req.body.description ?? "").trim();
  const durationMinutes = Number(req.body.durationMinutes ?? 15);
  const location = String(req.body.location ?? "Google Meet").trim() || "Google Meet";
  const timezone = String(req.body.timezone ?? "Asia/Kolkata").trim() || "Asia/Kolkata";
  const isActive = req.body.isActive === false ? 0 : 1;
  const isHidden = req.body.isHidden === true ? 1 : 0;

  try {
    const event = await withTransaction(async (connection) => {
      const unique = await ensureUniqueSlug(connection, slug, eventTypeId);
      if (!unique) throw new Error("Slug already exists");

      await connection.execute(
        `UPDATE event_types
         SET title = ?, description = ?, slug = ?, duration_minutes = ?, location = ?, timezone = ?, is_active = ?, is_hidden = ?
         WHERE id = ? AND user_id = ?`,
        [title, description, slug, durationMinutes, location, timezone, isActive, isHidden, eventTypeId, DEFAULT_USER_ID],
      );

      const [rows] = await connection.execute("SELECT * FROM event_types WHERE id = ?", [eventTypeId]);
      return rows[0];
    });

    res.json(mapEventType(event));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/event-types/:id", async (req, res) => {
  await query("DELETE FROM event_types WHERE id = ? AND user_id = ?", [
    Number(req.params.id),
    DEFAULT_USER_ID,
  ]);
  res.status(204).end();
});

app.get("/api/availability", async (_req, res) => {
  const [user] = await pool.execute("SELECT timezone FROM users WHERE id = ?", [DEFAULT_USER_ID]);
  const rules = await query(
    "SELECT id, day_of_week AS dayOfWeek, start_time AS startTime, end_time AS endTime, is_active AS isActive FROM availability_rules WHERE user_id = ? ORDER BY day_of_week ASC",
    [DEFAULT_USER_ID],
  );
  res.json({
    timezone: user[0]?.timezone ?? "Asia/Kolkata",
    rules: rules.map((rule) => ({ ...rule, isActive: Boolean(rule.isActive) })),
  });
});

app.put("/api/availability", async (req, res) => {
  const timezone = String(req.body.timezone ?? "Asia/Kolkata").trim() || "Asia/Kolkata";
  const rules = Array.isArray(req.body.rules) ? req.body.rules : [];

  await withTransaction(async (connection) => {
    await connection.execute("UPDATE users SET timezone = ? WHERE id = ?", [timezone, DEFAULT_USER_ID]);
    for (const rule of rules) {
      await connection.execute(
        `UPDATE availability_rules
         SET start_time = ?, end_time = ?, is_active = ?
         WHERE id = ? AND user_id = ?`,
        [rule.startTime, rule.endTime, rule.isActive ? 1 : 0, rule.id, DEFAULT_USER_ID],
      );
    }
  });

  res.json({ ok: true });
});

app.get("/api/bookings", async (req, res) => {
  const scope = req.query.scope === "past" ? "past" : "upcoming";
  const comparator = scope === "past" ? "<" : ">=";
  const rows = await query(
    `SELECT b.*, e.title AS event_title, e.slug
     FROM bookings b
     JOIN event_types e ON e.id = b.event_type_id
     WHERE e.user_id = ? AND b.booking_date ${comparator} CURDATE()
     ORDER BY b.booking_date ${scope === "past" ? "DESC" : "ASC"}, b.start_time ASC`,
    [DEFAULT_USER_ID],
  );
  res.json(rows.map(mapBooking));
});

app.patch("/api/bookings/:id/cancel", async (req, res) => {
  const bookingId = Number(req.params.id);
  await query("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [bookingId]);
  const rows = await query(
    `SELECT b.*, e.title AS event_title, e.slug
     FROM bookings b
     JOIN event_types e ON e.id = b.event_type_id
     WHERE b.id = ?`,
    [bookingId],
  );
  res.json(mapBooking(rows[0]));
});

app.get("/api/public/event-types/:slug", async (req, res) => {
  const rows = await query(
    "SELECT * FROM event_types WHERE slug = ? AND user_id = ? LIMIT 1",
    [req.params.slug, DEFAULT_USER_ID],
  );
  if (!rows.length) return res.status(404).json({ error: "Event type not found" });
  res.json(mapEventType(rows[0]));
});

app.get("/api/public/event-types/:slug/slots", async (req, res) => {
  const date = String(req.query.date ?? "");
  if (!date) return res.status(400).json({ error: "date is required" });

  const rows = await query(
    "SELECT id FROM event_types WHERE slug = ? AND user_id = ? LIMIT 1",
    [req.params.slug, DEFAULT_USER_ID],
  );
  if (!rows.length) return res.status(404).json({ error: "Event type not found" });

  const slots = await getSlotsForDate(rows[0].id, date);
  res.json(slots);
});

app.post("/api/public/bookings", async (req, res) => {
  const { slug, bookingDate, startTime, bookerName, bookerEmail, timezone, notes } = req.body;
  if (!slug || !bookingDate || !startTime || !bookerName || !bookerEmail) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const booking = await withTransaction(async (connection) => {
      const [eventRows] = await connection.execute(
        "SELECT * FROM event_types WHERE slug = ? AND user_id = ? LIMIT 1",
        [slug, DEFAULT_USER_ID],
      );

      if (!eventRows.length) {
        throw new Error("Event type not found");
      }

      const eventType = eventRows[0];
      const slots = await getSlotsForDate(eventType.id, bookingDate);
      const slot = slots.find((item) => item.startTime === startTime);
      if (!slot) {
        throw new Error("This time slot is no longer available");
      }

      const [result] = await connection.execute(
        `INSERT INTO bookings (event_type_id, booker_name, booker_email, booking_date, start_time, end_time, timezone, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
        [eventType.id, bookerName, bookerEmail, bookingDate, slot.startTime, slot.endTime, timezone ?? eventType.timezone, notes ?? ""],
      );

      const [rows] = await connection.execute(
        `SELECT b.*, e.title AS event_title, e.slug
         FROM bookings b
         JOIN event_types e ON e.id = b.event_type_id
         WHERE b.id = ?`,
        [result.insertId],
      );

      return rows[0];
    });

    res.status(201).json(mapBooking(booking));
  } catch (error) {
    const status = error.message.includes("available") ? 409 : 400;
    res.status(status).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Cal clone backend listening on http://localhost:${PORT}`);
});
