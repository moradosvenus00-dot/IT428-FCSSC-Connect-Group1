import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "../components/WorkspaceUI";
import { attendanceEvent, demoDate, displayDate } from "../data/records";
import { pageInfo } from "../data/sections";
import { useWorkspace } from "../data/workspace";

export function WorkspaceHeader({ menuButton }: { menuButton?: ReactNode }) {
  const { pathname, search } = useLocation();
  const { section, child, title } = pageInfo(pathname);
  const { members, draft, saveAttendance } = useWorkspace();
  const dashboard = section.path === "/";

  return (
    <header className="page-header">
      {!dashboard && (
        <nav className="frame breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li><Link to="/">Dashboard</Link></li>
            {child && <li>{section.title}</li>}
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
      )}
      <div className="frame header-inner">
        {menuButton}
        <h1 id="page-heading" tabIndex={-1}>{title}</h1>
        {dashboard && (
          <div className="header-actions">
            <div className="header-date">
              <Icon name="activities" size={18} />
              <time dateTime={demoDate}>{displayDate(demoDate)}</time>
            </div>
            <Link className="button button-primary" to="/registration">
              {members.some((member) => member.status === "pending") ? "Review registrations" : "View registrations"}
            </Link>
          </div>
        )}
        {child?.path === "/attendance" && (
          <button type="button" className="button button-primary"
            disabled={draft?.eventId !== attendanceEvent(search).id} onClick={saveAttendance}>
            Save changes
          </button>
        )}
      </div>
    </header>
  );
}
