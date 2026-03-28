"use client";

import Link from "next/link";
import { BadgeHelp, CalendarDays, Clock3, Copy, ExternalLink, Gift, Grid2x2, Link2, Settings, Sparkles, UserRound, Workflow } from "lucide-react";
import type { ReactNode } from "react";

const navItems = [
  { href: "/event-types", label: "Event types", icon: Link2, key: "event-types" },
  { href: "/bookings", label: "Bookings", icon: CalendarDays, key: "bookings" },
  { href: "/availability", label: "Availability", icon: Clock3, key: "availability" },
  { href: "#", label: "Teams", icon: UserRound, key: "teams" },
  { href: "#", label: "Apps", icon: Grid2x2, key: "apps" },
  { href: "#", label: "Routing", icon: Workflow, key: "routing" },
  { href: "#", label: "Workflows", icon: Sparkles, key: "workflows" },
  { href: "#", label: "Insights", icon: BadgeHelp, key: "insights" },
];

export function AdminShell({
  active,
  children,
}: {
  active: string;
  children: ReactNode;
}) {
  return (
    <main className="dashboardShell">
      <aside className="sidebar">
        <div className="sidebarTop">
          <div className="userPill">
            <span className="userAvatar">S</span>
            <span className="userText">Souranshu ...</span>
          </div>
        </div>

        <nav className="sidebarNav">
          {navItems.map(({ href, label, icon: Icon, key }) => (
            <Link key={key} href={href} className={active === key ? "sidebarItem active" : "sidebarItem"}>
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="sidebarBottom">
          <a href="#">
            <ExternalLink size={18} />
            View public page
          </a>
          <a href="#">
            <Copy size={18} />
            Copy public page link
          </a>
          <a href="#">
            <Gift size={18} />
            Refer and earn
          </a>
          <a href="#">
            <Settings size={18} />
            Settings
          </a>
          <span>© 2026 Cal.com, Inc. v6.3.7-h-72796ce</span>
        </div>
      </aside>

      <section className="dashboardMain">{children}</section>

      <style jsx global>{`
        .dashboardShell{min-height:100vh;display:grid;grid-template-columns:310px 1fr;background:#111;color:#f4f4f4}.sidebar{display:flex;flex-direction:column;justify-content:space-between;padding:16px;border-right:1px solid var(--dark-border);background:#171717}.userPill{display:flex;align-items:center;gap:12px;height:56px;padding:0 12px;border-radius:14px;background:#131313;font-size:18px;font-weight:700}.userAvatar{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#d1d5db,#6ee7b7);color:#111;font-size:13px;font-weight:800}.userText{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sidebarNav{display:grid;gap:8px;margin:18px 0 auto}.sidebarItem,.sidebarBottom a{display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px;color:#d2d2d2;font-size:18px;font-weight:700}.sidebarItem.active{background:#3a3a3a;color:#fff}.sidebarBottom{display:grid;gap:8px;color:#b5b5b5}.sidebarBottom span{padding:12px 14px 0;color:#7f7f7f;font-size:14px}.dashboardMain{padding:32px 28px}.dashboardHeader{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;margin-bottom:28px}.dashboardHeader h1{margin:0;font-size:50px;letter-spacing:-.06em}.dashboardHeader p{margin:8px 0 0;color:#c8c8c8;font-size:18px}.dashboardActions{display:flex;gap:12px}.searchField{display:flex;align-items:center;gap:12px;min-width:328px;height:52px;padding:0 18px;border:1px solid var(--dark-border);border-radius:16px;color:#9f9f9f;background:#101010}.searchField input,.dashboardInput,.dashboardTextarea,.durationInput input,.dashboardSelect{width:100%;background:transparent;border:0;outline:0;color:inherit;font-size:18px}.newButton,.solidButton{display:inline-flex;align-items:center;gap:10px;height:52px;padding:0 20px;border:0;border-radius:16px;background:#fff;color:#111;font-size:18px;font-weight:800;cursor:pointer}.ghostButton{height:52px;padding:0 20px;border:0;border-radius:16px;background:transparent;color:#d8d8d8;font-size:18px;font-weight:700;cursor:pointer}.panelCard,.eventList,.availabilityCard,.bookingCard{border:1px solid var(--dark-border);border-radius:18px;background:#111}.eventRow,.bookingRow{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:24px 28px;border-bottom:1px solid #262626}.eventRow:last-child,.bookingRow:last-child{border-bottom:0}.durationBadge{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:6px 10px;border-radius:10px;background:#3a3a3a;color:#ededed;font-weight:800}.iconButton{display:grid;place-items:center;width:50px;height:50px;border:1px solid #363636;background:#141414;color:#ececec;cursor:pointer}.modalBackdrop{position:fixed;inset:0;display:grid;place-items:center;padding:28px;background:rgba(0,0,0,.62);backdrop-filter:blur(3px)}.modalCard{width:min(780px,100%);max-height:88vh;overflow:auto;padding:34px 42px 22px;border-radius:26px;background:#111;border:1px solid #252525;box-shadow:0 24px 64px rgba(0,0,0,.45)}.modalCard h2{margin:0;font-size:34px;letter-spacing:-.06em}.modalCard p{margin:10px 0 28px;color:#b7b7b7;font-size:18px}.formStack{display:grid;gap:18px}.formRow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.fieldLabel{display:block;margin-bottom:10px;font-size:16px;font-weight:800;color:#e8e8e8}.dashboardInput,.dashboardTextarea,.durationInput,.dashboardSelect{min-height:52px;padding:14px 18px;border:1px solid #313131;border-radius:16px;background:#101010;color:#ebebeb}.dashboardTextarea{resize:vertical;min-height:120px}.durationInput{display:flex;align-items:center;gap:14px}.durationInput span{color:#c7c7c7;font-weight:700}.modalFooter{position:sticky;bottom:0;display:flex;justify-content:flex-end;gap:12px;margin-top:24px;padding-top:18px;border-top:1px solid #232323;background:linear-gradient(to top,#111 78%,rgba(17,17,17,.92))}.statusChip{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:999px;background:#1a1a1a;border:1px solid #2f2f2f;color:#d8d8d8;font-size:14px;font-weight:700}.statusChip.cancelled{color:#fca5a5;border-color:#5b2323}.statusChip.confirmed{color:#86efac;border-color:#1f5c36}.inlineMessage{margin-top:16px;color:#fda4af}.sectionGrid{display:grid;gap:18px}.sectionHeading{margin:0 0 16px;font-size:28px;letter-spacing:-.05em}.emptyState{padding:28px;color:#9f9f9f;text-align:center}@media (max-width:980px){.dashboardShell{grid-template-columns:1fr}.sidebar{display:none}.dashboardHeader{flex-direction:column}.dashboardActions,.searchField{width:100%}.eventRow,.bookingRow{flex-direction:column;align-items:flex-start}.formRow{grid-template-columns:1fr}}
      `}</style>
    </main>
  );
}
