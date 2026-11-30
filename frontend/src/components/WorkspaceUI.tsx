import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { displayDate, initials, type CouncilEvent } from "../data/records";

const paths = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="14" width="6.5" height="6.5" rx="1" />
    </>
  ),
  members: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m2-15a3 3 0 0 1 0 6m4 9v-2a4 4 0 0 0-3-3.9" />
    </>
  ),
  activities: (
    <>
      <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
      <path d="M7.5 3.5v4m9-4v4m-13 3h17m-13 4h2m3 0h2" />
    </>
  ),
  announcements: (
    <>
      <path d="M4 10v4a2 2 0 0 0 2 2h2l3 4h2l-1.5-4L20 19V5l-9 3H6a2 2 0 0 0-2 2Zm6-2v8" />
    </>
  ),
  arrow: <path d="M4.5 12h14m-5-5 5 5-5 5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  search: (
    <>
      <circle cx="10.75" cy="10.75" r="5.75" />
      <path d="m15 15 4.25 4.25" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  check: <path d="m5 12 4 4L19 6" />,
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

const statuses = {
  active: ["Active", "success"],
  pending: ["Pending", "warning"],
  declined: ["Declined", "error"],
  completed: ["Completed", "neutral"],
  planned: ["Planned", "success"],
  review: ["For review", "warning"],
  resolved: ["Resolved", "success"],
  settled: ["Settled", "success"],
  waived: ["Waived", "neutral"],
  present: ["Present", "success"],
  absent: ["Absent", "error"],
  unmarked: ["Unmarked", "neutral"],
} as const;

export function Badge({ status }: { status: keyof typeof statuses }) {
  const [label, tone] = statuses[status];
  return <span className={`badge badge-${tone}`}>{label}</span>;
}

export function Avatar({ name, tone = "" }: { name: string; tone?: string }) {
  return (
    <span className={`avatar ${tone}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function Metric({
  value,
  label,
  to,
  attention = false,
}: {
  value: number;
  label: string;
  to: string;
  attention?: boolean;
}) {
  return (
    <Link to={to} className={`surface metric${attention && value > 0 ? " metric-attention" : ""}`}>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
    </Link>
  );
}

export function Cover({ photo }: { photo: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`cover cover-${photo}`} aria-hidden="true">
      {!failed && <img src={`/covers/${photo}.jpg`} alt="" onError={() => setFailed(true)} />}
    </div>
  );
}

export function ImageCard({
  photo,
  children,
  className = "",
}: {
  photo: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={`surface image-card ${className}`}>
      <Cover photo={photo} />
      <div className="image-card-body">{children}</div>
    </article>
  );
}

export function EventMeta({ event }: { event: CouncilEvent }) {
  return (
    <p className="event-meta">
      <time dateTime={event.date}>{displayDate(event.date)}</time>
      <span className="meta-dot" aria-hidden="true" />
      <span>{event.venue}</span>
    </p>
  );
}

export function EventContext({
  event,
  children,
  action,
}: {
  event: CouncilEvent;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="surface event-context">
      <Cover key={event.id} photo={event.cover} />
      <div className="context-body">
        <div>
          <h2>{event.title}</h2>
          <EventMeta event={event} />
          {children}
        </div>
        {action}
      </div>
    </div>
  );
}

export function SearchBox({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className="search-box">
      <Icon name="search" size={18} />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        placeholder={`${label}…`}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`select-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <span className="select-wrap">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={16} />
      </span>
    </div>
  );
}

export function Toolbar({ search, children }: { search?: ReactNode; children?: ReactNode }) {
  return (
    <div className="toolbar">
      {search}
      {children}
    </div>
  );
}

export function ResponsiveFilters({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className="responsive-filters">
      <button
        type="button"
        className="button button-secondary filter-toggle"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        Filters
        <Icon name="chevron" size={16} />
      </button>
      <div className={`filter-fields${expanded ? " filters-open" : ""}`} id={id}>
        {children}
      </div>
    </div>
  );
}

export function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button type="button" key={key} aria-pressed={value === key} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function RecordsTable({
  columns,
  rows,
  name,
}: {
  columns: string[];
  rows: { id: string; cells: ReactNode[] }[];
  name: string;
}) {
  return (
    <div className="surface table-surface">
      <table className="records-table" aria-label={name} role="table">
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => (
              <th scope="col" key={column} role="columnheader">
                {column === "Action" ? <span className="sr-only">Action</span> : column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(({ id, cells }) => (
            <tr key={id} role="row">
              {cells.map((cell, index) => (
                <td
                  role="cell"
                  key={columns[index]}
                  data-label={index > 0 && columns[index] !== "Action" ? columns[index] : undefined}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="surface empty-state">
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  error,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
}) {
  const id = useId();
  return (
    <div className="text-field">
      <label htmlFor={id}>
        {label}
        {required && <span> (required)</span>}
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={240}
        value={value}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p className="field-error" role="alert" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

let openModalCount = 0;

export function Modal({
  title,
  eyebrow,
  kind = "dialog",
  children,
  onClose,
  footer,
}: {
  title: string;
  eyebrow?: string;
  kind?: "drawer" | "dialog" | "menu-drawer";
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    openModalCount += 1;
    document.body.classList.add("modal-open");
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      openModalCount -= 1;
      if (openModalCount === 0) document.body.classList.remove("modal-open");
      if (previous?.isConnected && previous !== document.body) {
        previous.focus({ preventScroll: true });
      } else if (kind === "drawer" && openModalCount === 0) {
        document.getElementById("page-heading")?.focus({ preventScroll: true });
      }
    };
  }, [kind]);

  return (
    <dialog
      ref={ref}
      className={`modal ${kind}`}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <header className="modal-header">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 id={id} tabIndex={-1} ref={headingRef}>
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label={kind === "menu-drawer" ? "Close menu" : "Close"}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </div>
    </dialog>
  );
}

export function Toast({ message, onClose }: { message?: string; onClose: () => void }) {
  return (
    <div className="toast-region" role="status">
      {message && (
        <div className="toast">
          <Icon name="check" size={18} />
          <span>{message}</span>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Dismiss confirmation"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export function DetailLink({
  kind,
  id,
  children,
  label,
}: {
  kind: string;
  id: string;
  children: ReactNode;
  label?: string;
}) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set(kind, id);
  return (
    <Link
      to={{ search: params.toString() }}
      state={{ drawerBack: true }}
      preventScrollReset
      className="text-link"
      aria-label={label}
    >
      {children}
      <Icon name="arrow" size={16} />
    </Link>
  );
}