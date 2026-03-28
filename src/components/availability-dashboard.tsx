"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { AdminShell } from "./admin-shell";
import { api } from "@/lib/api";
import type { AvailabilityResponse, AvailabilityRule } from "@/lib/types";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function AvailabilityDashboard() {
  const [state, setState] = useState<AvailabilityResponse>({ timezone: "Asia/Kolkata", rules: [] });
  const [message, setMessage] = useState("Loading availability...");

  useEffect(() => {
    void (async () => {
      try {
        const data = await api.getAvailability();
        setState(data);
        setMessage("");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to load availability");
      }
    })();
  }, []);

  function updateRule(id: number, patch: Partial<AvailabilityRule>) {
    setState((current) => ({
      ...current,
      rules: current.rules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)),
    }));
  }

  async function save() {
    await api.saveAvailability(state);
    setMessage("Availability saved.");
  }

  return (
    <AdminShell active="availability">
      <div className="dashboardHeader">
        <div>
          <h1>Availability</h1>
          <p>Set available days, hours, and timezone for your public booking pages.</p>
        </div>
        <div className="dashboardActions">
          <button className="newButton" onClick={() => void save()}>
            <Save size={18} />
            Save changes
          </button>
        </div>
      </div>

      {message ? <div className="inlineMessage success">{message}</div> : null}

      <div className="sectionGrid">
        <div className="availabilityCard timezoneCard">
          <div className="cardInner">
            <h2 className="sectionHeading">Timezone</h2>
            <input
              className="dashboardInput"
              value={state.timezone}
              onChange={(event) => setState((current) => ({ ...current, timezone: event.target.value }))}
            />
          </div>
        </div>

        <div className="availabilityCard">
          <div className="cardInner">
            <h2 className="sectionHeading">Weekly hours</h2>
            <div className="rulesList">
              {state.rules.map((rule) => (
                <div key={rule.id} className="ruleRow">
                  <div className="ruleDay">{days[rule.dayOfWeek]}</div>
                  <label className="ruleToggle">
                    <input
                      type="checkbox"
                      checked={rule.isActive}
                      onChange={(event) => updateRule(rule.id, { isActive: event.target.checked })}
                    />
                    <span>{rule.isActive ? "Available" : "Off"}</span>
                  </label>
                  <input
                    className="dashboardInput compact"
                    value={String(rule.startTime).slice(0, 5)}
                    onChange={(event) => updateRule(rule.id, { startTime: `${event.target.value}:00` })}
                  />
                  <input
                    className="dashboardInput compact"
                    value={String(rule.endTime).slice(0, 5)}
                    onChange={(event) => updateRule(rule.id, { endTime: `${event.target.value}:00` })}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .success{color:#86efac}.cardInner{padding:24px}.rulesList{display:grid;gap:12px}.ruleRow{display:grid;grid-template-columns:1.4fr .9fr 1fr 1fr;gap:12px;align-items:center;padding:16px;border:1px solid #262626;border-radius:14px;background:#131313}.ruleDay{font-size:18px;font-weight:700}.ruleToggle{display:flex;align-items:center;gap:10px;color:#d8d8d8}.compact{min-height:48px}@media (max-width:980px){.ruleRow{grid-template-columns:1fr}}
      `}</style>
    </AdminShell>
  );
}
