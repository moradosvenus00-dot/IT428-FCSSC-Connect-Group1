import { useFilters } from "../utils/useFilters";
import { Link } from "react-router-dom";
import { matches, programs, avatarTone } from "../data/records";
import { Avatar, Badge, DetailLink, EmptyState, Icon, RecordsTable, SearchBox, SectionHeading, SelectField, Toolbar } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";

const registrationOptions: [string, string][] = [
  ["pending", "Pending"],
  ["all", "All registrations"],
  ["active", "Active"],
  ["declined", "Declined"],
];
export default function Registrations() {
  const { members } = useWorkspace();
  const { params, set, query } = useFilters();
  const status = params.get("status") ?? "pending";
  const pending = members.filter((member) => member.status === "pending").length;
  const records = members.filter(
    (member) =>
      (status === "all" || member.status === status) &&
      matches(query, member.name, programs[member.program]),
  );
  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <SectionHeading title="Registration review">
        <span className="section-note">{pending} pending</span>
      </SectionHeading>
      <Toolbar
        search={
          <SearchBox
            label="Search registrations"
            value={query}
            onChange={(value) => set("q", value)}
          />
        }
      >
        <SelectField
          label="Status"
          value={status}
          options={registrationOptions}
          onChange={(value) => set("status", value)}
        />
      </Toolbar>
      {records.length ? (
        <RecordsTable
          name="Membership registrations"
          columns={["Name", "Program", "Year level", "Status", "Action"]}
          rows={records.map((member) => ({
            id: member.id,
            cells: [
              <div key="name" className="person-cell">
                <Avatar name={member.name} tone={avatarTone(member.id)} />
                <strong>{member.name}</strong>
              </div>,
              programs[member.program],
              `Year ${member.year}`,
              <Badge key="status" status={member.status} />,
              <DetailLink key="action"
                kind="applicant"
                id={member.id}
                label={
                  member.status === "pending"
                    ? `Review ${member.name}`
                    : `View registration for ${member.name}`
                }
              >
                {member.status === "pending" ? "Review" : "View registration"}
              </DetailLink>,
            ],
          }))}
        />
      ) : status === "pending" && pending === 0 ? (
        <EmptyState
          title="All caught up"
          action={
            <Link className="text-link" to="/registration?status=all">
              All registrations
              <Icon name="arrow" size={16} />
            </Link>
          }
        >
          There are no pending applications to review.
        </EmptyState>
      ) : (
        <EmptyState
          title="No matching registrations"
          action={
            <Link className="text-link" to="/registration?status=all">
              All registrations
            </Link>
          }
        >
          Try another name, program, or status.
        </EmptyState>
      )}
    </main>
  );
}
