import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { findIssues } from "../clash";
import { needsChase, todayISO } from "../model";
import { useStore } from "../store";
import { ClientsScreen } from "../screens/Clients";
import { DiaryScreen } from "../screens/Diary";
import { JobDetail } from "../screens/JobDetail";
import { JobForm } from "../screens/JobForm";
import { TodayScreen } from "../screens/Today";
import { VoiceJob } from "../screens/VoiceJob";

const INSTALL_KEY = "trids-manager-install-hidden";

function screenTitle(path: string, search: string): string {
  if (path === "/") return "Today";
  if (path.startsWith("/diary")) return "Diary";
  if (path.startsWith("/clients")) return "Clients";
  if (path.endsWith("/edit")) return "Edit job";
  if (path.startsWith("/job/new")) return search.includes("from=") ? "Revisit" : "New callout";
  if (path.startsWith("/job/")) return "Job";
  if (path.startsWith("/voice")) return "Talk to fill a job";
  return "Trids Manager";
}

function IconToday() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8v5l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconDiary() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 3v4M16 3v4M4 10h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function IconClients() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="9" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M4 19c.6-2.6 2.5-4 5-4s4.4 1.4 5 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17" cy="9" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 15c1.8.3 3.2 1.4 4 3.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Shell() {
  const { jobs } = useStore();
  const location = useLocation();
  const [keyboard, setKeyboard] = useState(false);
  const [hideInstall, setHideInstall] = useState(() => localStorage.getItem(INSTALL_KEY) === "1");
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));

  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) setKeyboard(true);
    };
    const onBlur = () => {
      window.setTimeout(() => {
        const active = document.activeElement;
        if (!(active instanceof HTMLElement) || !["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) setKeyboard(false);
      }, 80);
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    return () => {
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, []);

  const today = todayISO();
  const todayJobs = jobs.filter((job) => job.date === today);
  const clashToday = todayJobs.some((job) => findIssues(job, todayJobs).overlaps.length > 0);
  const chaseCount = jobs.filter((job) => needsChase(job, today) && job.date !== today).length;
  const title = screenTitle(location.pathname, location.search);

  return (
    <div className="phone">
      <header className="top">
        <img src="/trids-logo.png" alt="TRIDS Gas and Plumbing" />
        <div>
          <h1>Trids Manager</h1>
          <p>{title}</p>
        </div>
      </header>
      <main>
        {!standalone && !hideInstall ? (
          <section className="install">
            <img src="/trids-logo.png" alt="" />
            <div>
              <strong>Keep it on this phone</strong>
              <p>Add Trids Manager to your home screen and it opens full screen, like Invoice Desk. Jobs stay on this phone.</p>
              <p>iPhone: Share, then Add to Home Screen. Android: menu, then Install app or Add to Home screen.</p>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem(INSTALL_KEY, "1");
                  setHideInstall(true);
                }}
              >
                Hide
              </button>
            </div>
          </section>
        ) : null}
        <Routes>
          <Route path="/" element={<TodayScreen />} />
          <Route path="/diary" element={<DiaryScreen />} />
          <Route path="/clients" element={<ClientsScreen />} />
          <Route path="/voice" element={<VoiceJob />} />
          <Route path="/job/new" element={<JobForm key={`new-${location.search}`} />} />
          <Route path="/job/:id" element={<JobDetail />} />
          <Route path="/job/:id/edit" element={<JobForm key={location.pathname} />} />
        </Routes>
      </main>
      <nav className={keyboard ? "tabs hidden" : "tabs"} aria-label="Main">
        <NavLink end to="/" className={({ isActive }) => `tab${isActive ? " active" : ""}`}>
          <IconToday />
          <span>Today</span>
          {clashToday || chaseCount > 0 ? <em className="badge">{clashToday ? "!" : chaseCount}</em> : null}
        </NavLink>
        <NavLink to="/diary" className={({ isActive }) => `tab${isActive ? " active" : ""}`}>
          <IconDiary />
          <span>Diary</span>
        </NavLink>
        <NavLink to="/job/new" className={({ isActive }) => `tab add${isActive ? " active" : ""}`} aria-label="New job">
          <IconPlus />
          <span>New job</span>
        </NavLink>
        <NavLink to="/clients" className={({ isActive }) => `tab${isActive ? " active" : ""}`}>
          <IconClients />
          <span>Clients</span>
        </NavLink>
      </nav>
    </div>
  );
}
