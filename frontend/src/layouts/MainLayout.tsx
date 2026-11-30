import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useBlocker,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Details } from "../components/Details";
import { attendanceEvent } from "../data/records";
import { pageInfo, primarySections } from "../data/sections";
import { Avatar, Icon, Modal, Toast } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";
import { WorkspaceProvider } from "./WorkspaceProvider";
import { PageStage } from "./PageStage";
import { WorkspaceHeader } from "./WorkspaceHeader";

const groups = primarySections.filter((section) => section.children.length);

const desktopQuery = "(min-width: 992px) and (hover: hover) and (pointer: fine)";

function useResponsiveMenu() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(desktopQuery).matches);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(desktopQuery);
    function update() {
      setDesktop(query.matches);
      if (query.matches) setMenuOpen(false);
    }
    query.addEventListener("change", update);
    update();
    return () => query.removeEventListener("change", update);
  }, []);
  return { desktop, menuOpen, setMenuOpen };
}

function Navigation({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const activeGroup = pageInfo(pathname).section.path;
  const [disclosure, setDisclosure] = useState<{ section: string; group: string | null } | null>(null);
  if (disclosure && (!expanded || disclosure.section !== activeGroup)) setDisclosure(null);
  const openGroup = disclosure ? disclosure.group : activeGroup;
  const scope = useId();

  function selectPage(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.currentTarget.getAttribute("aria-current") === "page") event.preventDefault();
    onNavigate?.();
  }

  return (
    <nav className="sidebar-nav" aria-label="Main navigation">
      <NavLink
        to="/"
        end
        aria-label="Dashboard"
        title={expanded ? undefined : "Dashboard"}
        onClick={selectPage}
        className="nav-item"
      >
        <Icon name="dashboard" />
        <span className="rail-label">Dashboard</span>
      </NavLink>
      {groups.map((group) => {
        const open = expanded && openGroup === group.path;
        const id = `${scope}-${group.icon}`;
        return (
          <div className="nav-group" key={group.path}>
            <button
              type="button"
              className={`nav-item${activeGroup === group.path ? " active-group" : ""}`}
              aria-label={group.title}
              title={expanded ? undefined : group.title}
              aria-controls={id}
              aria-expanded={open}
              onClick={() => setDisclosure({ section: activeGroup, group: open ? null : group.path })}
            >
              <Icon name={group.icon} />
              <span className="rail-label">{group.title}</span>
              <span className="nav-chevron rail-label">
                <Icon name="chevron" size={16} />
              </span>
            </button>
            <div id={id} className="nav-children" hidden={!open}>
              {group.children.map(({ path, title }) => (
                <NavLink end to={path} onClick={selectPage} key={path}>
                  {title}
                </NavLink>
              ))}
            </div>
          </div>
        );
      })}
      <NavLink
        to="/announcements"
        end
        aria-label="Announcements"
        title={expanded ? undefined : "Announcements"}
        onClick={selectPage}
        className="nav-item"
      >
        <Icon name="announcements" />
        <span className="rail-label">Announcements</span>
      </NavLink>
    </nav>
  );
}

function Officer() {
  return (
    <div className="officer">
      <Avatar name="Council Officer" />
      <div className="rail-label">
        <strong>Council Officer</strong>
        <span>Officer workspace</span>
      </div>
    </div>
  );
}

function DesktopRail() {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const expanded = hovered || focused;
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function enterRail(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    setHovered(true);
  }

  return (
    <aside
      className={`desktop-rail${expanded ? " rail-expanded" : ""}`}
      onPointerEnter={enterRail}
      onPointerMove={hovered ? undefined : enterRail}
      onPointerLeave={(event) => {
        if (event.pointerType === "touch") return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setHovered(false), 150);
      }}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="rail-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            FC
          </span>
          <span className="brand-name rail-label">FCSSC Connect</span>
        </div>
        <Navigation expanded={expanded} />
        <Officer />
      </div>
    </aside>
  );
}

function WorkspaceShell() {
  const { desktop, menuOpen, setMenuOpen } = useResponsiveMenu();
  const location = useLocation();
  const { pathname } = location;
  const navigationType = useNavigationType();
  const visited = useRef<string | null>(null);
  const { draft, saveAttendance, discardAttendance, toast, clearToast } = useWorkspace();
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    Boolean(
      draft &&
      currentLocation.pathname === "/attendance" &&
      (nextLocation.pathname !== "/attendance" ||
        attendanceEvent(currentLocation.search).id !== attendanceEvent(nextLocation.search).id),
    ),
  );

  // Dito natin iche-check kung nasa member portal
  const isMemberPortal = pathname === "/member-portal";

  useLayoutEffect(() => {
    document.title = `${pageInfo(pathname).title} · FCSSC Connect`;
    if (
      visited.current !== null &&
      visited.current !== pathname &&
      !document.querySelector("dialog[open]")
    ) {
      document.getElementById("page-heading")?.focus({ preventScroll: true });
    }
    visited.current = pathname;
  }, [pathname]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="workspace-shell">
      <Link
        to="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("page-heading")?.focus();
        }}
      >
        Skip to content
      </Link>

      {/* ITAGO ANG SIDEBAR KUNG NASA MEMBER PORTAL */}
      {desktop && !isMemberPortal && <DesktopRail />}
      
      <div className="workspace-main">
        {/* ITAGO ANG HEADER KUNG NASA MEMBER PORTAL */}
        {!isMemberPortal && (
          <WorkspaceHeader menuButton={!desktop && (
            <button
              type="button"
              className="icon-button mobile-menu-button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" />
            </button>
          )} />
        )}
        
        <PageStage location={location} navigationType={navigationType} historyIndex={window.history.state?.idx}>
          <Outlet />
          <footer className="frame workspace-footer">
            <span className="demo-mark">
              <span aria-hidden="true" />
              Demo data
            </span>
          </footer>
        </PageStage>
      </div>
      
      {menuOpen && !desktop && !isMemberPortal && (
        <Modal kind="menu-drawer" title="FCSSC Connect" onClose={closeMenu} footer={<Officer />}>
          <Navigation expanded onNavigate={closeMenu} />
        </Modal>
      )}
      <Details />
      {blocker.state === "blocked" && (
        <Modal
          title="Unsaved attendance changes"
          onClose={blocker.reset}
          footer={
            <>
              <button type="button" className="button button-quiet" onClick={blocker.reset}>
                Keep editing
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  discardAttendance();
                  blocker.proceed();
                }}
              >
                Discard
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  saveAttendance();
                  blocker.proceed();
                }}
              >
                Save
              </button>
            </>
          }
        >
          <p className="muted">Save changes to this event’s roster before leaving?</p>
        </Modal>
      )}
      <Toast message={toast?.text} onClose={clearToast} />
    </div>
  );
}

export default function MainLayout() {
  return (
    <WorkspaceProvider>
      <WorkspaceShell />
    </WorkspaceProvider>
  );
}