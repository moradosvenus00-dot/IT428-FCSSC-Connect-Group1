import { useFilters } from "../utils/useFilters";
import { useNavigate } from "react-router-dom";
import { attendanceEvent, events, matches, programs, type AttendanceStatus, avatarTone } from "../data/records";
import { Avatar, EmptyState, EventContext, RecordsTable, SearchBox, SectionHeading, SelectField, Toolbar } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";

export default function Attendance() {
  const { members, attendance, draft, markAttendance } = useWorkspace();
  const { params, set, query } = useFilters();
  const navigate = useNavigate();
  const event = attendanceEvent(params.toString());
  const activeDraft = draft?.eventId === event.id ? draft : null;
  const marks = activeDraft?.marks ?? attendance[event.id] ?? {};
  const roster = event.roster.map((id) => members.find((member) => member.id === id)!);
  const rows = roster.filter((member) =>
    matches(query, member.name, programs[member.program], member.program),
  );
  const present = roster.filter((member) => marks[member.id] === "present").length;
  const absent = roster.filter((member) => marks[member.id] === "absent").length;
  const changeEvent = (id: string) => {
    const next = new URLSearchParams(params);
    next.set("event", id);
    navigate({ search: next.toString() }, { preventScrollReset: true });
  };

  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <EventContext
        event={event}
        action={
          <SelectField
            label="Change event"
            className="event-select"
            value={event.id}
            options={events.map((item) => [item.id, item.title])}
            onChange={changeEvent}
          />
        }
      >
        <div className="attendance-totals">
          <span>
            Present <strong>{present}</strong>
          </span>
          <span>
            Absent <strong>{absent}</strong>
          </span>
          <span>
            Unmarked <strong>{roster.length - present - absent}</strong>
          </span>
        </div>
      </EventContext>
      <section className="operational-section">
        <SectionHeading title="Event roster">
          {activeDraft && <span className="section-note unsaved-note">Unsaved changes</span>}
        </SectionHeading>
        <Toolbar
          search={
            <SearchBox
              label="Search roster"
              value={query}
              onChange={(value) => set("q", value)}
            />
          }
        />
        {rows.length ? (
          <RecordsTable
            name={`${event.title} roster`}
            columns={["Name", "Program", "Attendance"]}
            rows={rows.map((member) => ({
              id: member.id,
              cells: [
                <div key="name" className="person-cell">
                  <Avatar name={member.name} tone={avatarTone(member.id)} />
                  <strong>{member.name}</strong>
                </div>,
                programs[member.program],
                <SelectField
                  key="attendance"
                  label={`Attendance for ${member.name}`}
                  className={`record-select mark-${marks[member.id] ?? "unmarked"}`}
                  value={marks[member.id] ?? ""}
                  onChange={(value) =>
                    markAttendance(
                      event.id,
                      member.id,
                      value ? (value as AttendanceStatus) : undefined,
                    )
                  }
                  options={[
                    ["", "Unmarked"],
                    ["present", "Present"],
                    ["absent", "Absent"],
                  ]}
                />,
              ],
            }))}
          />
        ) : (
          <EmptyState
            title="No matching attendees"
            action={
              <button type="button" className="text-link" onClick={() => set("q", "")}>
                Clear search
              </button>
            }
          >
            Try another name or program.
          </EmptyState>
        )}
      </section>
    </main>
  );
}
