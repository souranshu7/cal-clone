USE cal_clone;

INSERT INTO users (id, name, email, username, timezone)
VALUES (1, 'Souranshu Chowdhury', 'souranshu@example.com', 'souranshu-chowdhury-sbhzvc', 'Asia/Kolkata')
ON DUPLICATE KEY UPDATE name = VALUES(name), timezone = VALUES(timezone);

INSERT INTO event_types (id, user_id, title, description, slug, duration_minutes, location, timezone, is_active, is_hidden)
VALUES
  (1, 1, '30 min meeting', 'General 30 minute meeting', '30min', 30, 'Google Meet', 'Asia/Kolkata', 1, 0),
  (2, 1, '15 min meeting', 'Quick intro call', '15min', 15, 'Google Meet', 'Asia/Kolkata', 1, 0),
  (3, 1, 'Secret meeting', 'Private booking link', 'secret', 15, 'Google Meet', 'Asia/Kolkata', 0, 1)
ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), duration_minutes = VALUES(duration_minutes), is_active = VALUES(is_active), is_hidden = VALUES(is_hidden);

DELETE FROM availability_rules WHERE user_id = 1;
INSERT INTO availability_rules (user_id, day_of_week, start_time, end_time, is_active)
VALUES
  (1, 1, '09:00:00', '17:00:00', 1),
  (1, 2, '09:00:00', '17:00:00', 1),
  (1, 3, '09:00:00', '17:00:00', 1),
  (1, 4, '09:00:00', '17:00:00', 1),
  (1, 5, '09:00:00', '17:00:00', 1),
  (1, 6, '10:00:00', '13:00:00', 0),
  (1, 0, '10:00:00', '13:00:00', 0);

INSERT INTO bookings (event_type_id, booker_name, booker_email, booking_date, start_time, end_time, timezone, notes, status)
VALUES
  (1, 'Alex Johnson', 'alex@example.com', DATE_ADD(CURDATE(), INTERVAL 2 DAY), '11:00:00', '11:30:00', 'Asia/Kolkata', 'Discuss product roadmap', 'confirmed'),
  (2, 'Priya Patel', 'priya@example.com', DATE_ADD(CURDATE(), INTERVAL 4 DAY), '09:30:00', '09:45:00', 'Asia/Kolkata', 'Quick intro', 'confirmed'),
  (1, 'Chris Lee', 'chris@example.com', DATE_SUB(CURDATE(), INTERVAL 3 DAY), '14:00:00', '14:30:00', 'Asia/Kolkata', 'Completed sync', 'confirmed')
ON DUPLICATE KEY UPDATE notes = VALUES(notes), status = VALUES(status);
