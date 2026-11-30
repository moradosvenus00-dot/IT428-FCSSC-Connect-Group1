import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { eventsPath } from "../data/sections";
import {
  announcements,
  displayDate,
  events,
  isUpcoming,
  programs,
  upcomingEvents,
  type CouncilEvent,
  type Member,
  type Penalty,
} from "../data/records";
import { Avatar, Badge, Cover, Icon, Modal, TextField } from "./WorkspaceUI";
import { useWorkspace } from "../data/workspace";

function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="facts">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Profile({ member, close }: { member: Member; close: () => void }) {
  const { attendance, penalties } = useWorkspace();
  const records = events.flatMap((event) => {
    const mark = attendance[event.id]?.[member.id];
    return mark ? [{ event, mark }] : [];
  });
  const linkedPenalties = penalties.filter((record) => record.memberId === member.id);
  return (
    <Modal kind="drawer" title={member.name} eyebrow="Member profile" onClose={close}>
      <div className="profile-identity">
        <Avatar name={member.name} />
        <div>
          <strong>
            {member.program} · Year {member.year}
          </strong>
          <p>{member.email}</p>
        </div>
        <Badge status={member.status} />
      </div>
      
      <section className="detail-section">
        <h3>Upcoming Activities</h3>
        <ul className="detail-list">
          {upcomingEvents.map((event) => (
            <li key={event.id}>
              <span>{event.title}</span>
              <small>{displayDate(event.date)}</small>
            </li>
          ))}
          {upcomingEvents.length === 0 && <p>No upcoming activities.</p>}
        </ul>
      </section>

      <section className="detail-section">
        <h3>Attendance History</h3>
        {records.length ? (
          <ul className="detail-list">
            {records.map(({ event, mark }) => (
              <li key={event.id}>
                <div>
                  <strong>{event.title}</strong>
                  <p>{displayDate(event.date)}</p>
                </div>
                <Badge status={mark} />
              </li>
            ))}
          </ul>
        ) : (
          <p>No attendance records.</p>
        )}
      </section>

      <section className="detail-section">
        <h3>Penalties</h3>
        {linkedPenalties.length ? (
          <ul className="detail-list">
            {linkedPenalties.map((record) => (
              <li key={record.id}>
                <div>
                  <strong>{record.reason}</strong>
                  <p>{events.find((event) => event.id === record.eventId)?.title}</p>
                </div>
                <Badge status={record.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No penalties recorded.</p>
        )}
      </section>
    </Modal>
  );
}

function Applicant({ member, close }: { member: Member; close: () => void }) {
  const { reviewMember } = useWorkspace();
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      <Modal
        kind="drawer"
        title={member.name}
        eyebrow="Membership registration"
        onClose={close}
        footer={
          member.status === "pending" ? (
            <>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => {
                  setConfirming(true);
                  setReason("");
                  setError("");
                }}
              >
                Decline
              </button>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  reviewMember(member.id, "active");
                  close();
                }}
              >
                Approve
              </button>
            </>
          ) : undefined
        }
      >
        <Facts
          items={[
            ["Status", <Badge key="status" status={member.status} />],
            ["Email", member.email],
            ["Program", programs[member.program]],
            ["Year level", `Year ${member.year}`],
            ...(member.declineReason
              ? [["Decline reason (demo)", member.declineReason] as [string, string]]
              : []),
          ]}
        />
      </Modal>
      {confirming && (
        <Modal
          title="Decline registration?"
          onClose={() => setConfirming(false)}
          footer={
            <>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button className="button button-primary" type="submit" form="decline-form">
                Decline registration
              </button>
            </>
          }
        >
          <p className="muted">
            This marks {member.name} as declined in the demo. The reason stays in this workspace.
          </p>
          <form
            id="decline-form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!reason.trim()) {
                setError("Enter a short reason for declining.");
                event.currentTarget.querySelector("textarea")?.focus();
                return;
              }
              reviewMember(member.id, "declined", reason.trim());
              close();
            }}
          >
            <TextField
              label="Decline reason"
              required
              value={reason}
              error={error}
              onChange={(value) => {
                setReason(value);
                if (value.trim()) setError("");
              }}
            />
          </form>
        </Modal>
      )}
    </>
  );
}

function EventDetail({ event, close }: { event: CouncilEvent; close: () => void }) {
  return (
    <Modal
      kind="drawer"
      title={event.title}
      eyebrow="Event details"
      onClose={close}
      footer={
        <Link className="button button-primary" to={`/attendance?event=${event.id}`}>
          Open attendance
          <Icon name="arrow" size={16} />
        </Link>
      }
    >
      <Facts
        items={[
          ["Date", displayDate(event.date)],
          ["Venue", event.venue],
          ["Status", <Badge key="status" status={event.status} />],
        ]}
      />
      <div className="detail-cover">
        <Cover photo={event.cover} />
      </div>
      <p>{event.description}</p>
    </Modal>
  );
}

function PenaltyDetail({ record, close }: { record: Penalty; close: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const { members, attendance, resolvePenalty } = useWorkspace();
  const member = members.find(({ id }) => id === record.memberId)!;
  const event = events.find(({ id }) => id === record.eventId)!;
  return (
    <>
      <Modal
        kind="drawer"
        title={member.name}
        eyebrow="Penalty record"
        onClose={close}
        footer={
          record.status === "pending" ? (
            <button
              className="button button-primary"
              type="button"
              onClick={() => setConfirming(true)}
            >
              Mark resolved
            </button>
          ) : undefined
        }
      >
        <Facts
          items={[
            ["Status", <Badge key="status" status={record.status} />],
            ["Event", event.title],
            ["Event date", displayDate(event.date)],
            ["Attendance", <Badge key="attendance" status={attendance[event.id]?.[member.id] ?? "unmarked"} />],
            ["Reason", record.reason],
          ]}
        />
      </Modal>
      {confirming && (
        <Modal
          title="Mark penalty resolved?"
          onClose={() => setConfirming(false)}
          footer={
            <>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  resolvePenalty(record.id);
                  close();
                }}
              >
                Mark resolved
              </button>
            </>
          }
        >
          <p className="muted">
            This updates the status in the demo. The record will still appear in All records.
          </p>
        </Modal>
      )}
    </>
  );
}

export function Details() {
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { members, penalties } = useWorkspace();
  const params = new URLSearchParams(search);
  function close(key: string) {
    if (state?.drawerBack) {
      navigate(-1);
    } else {
      const next = new URLSearchParams(search);
      next.delete(key);
      navigate({ search: next.toString() }, { replace: true, preventScrollReset: true });
    }
  }

  if (pathname === "/members" || pathname === "/member-view") {
    const member = members.find(({ id }) => id === params.get("member"));
    if (member) return <Profile key={member.id} member={member} close={() => close("member")} />;
  }
  if (pathname === "/registration") {
    const member = members.find(({ id }) => id === params.get("applicant"));
    if (member)
      return <Applicant key={member.id} member={member} close={() => close("applicant")} />;
  }
  if (pathname === eventsPath) {
    const event = events.find(({ id }) => id === params.get("event"));
    if (event) return <EventDetail key={event.id} event={event} close={() => close("event")} />;
  }
  if (pathname === "/penalties") {
    const record = penalties.find(({ id }) => id === params.get("penalty"));
    if (record)
      return <PenaltyDetail key={record.id} record={record} close={() => close("penalty")} />;
  }
  if (pathname === "/" || pathname === "/announcements") {
    const item = announcements.find(({ id }) => id === params.get("announcement"));
    if (item) {
      const event = events.find(({ id }) => id === item.eventId);
      return (
        <Modal
          key={item.id}
          kind="drawer"
          title={item.title}
          eyebrow="Announcement"
          onClose={() => close("announcement")}
          footer={
            event ? (
              <Link
                className="button button-primary"
                to={`${eventsPath}?phase=${isUpcoming(event) ? "upcoming" : "past"}&event=${event.id}`}
              >
                View event
                <Icon name="arrow" size={16} />
              </Link>
            ) : undefined
          }
        >
          <time className="detail-date" dateTime={item.date}>
            {displayDate(item.date)}
          </time>
          <p>{item.body}</p>
        </Modal>
      );
    }
  }
  return null;
}