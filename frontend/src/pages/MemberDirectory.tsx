import { useFilters } from "../utils/useFilters";
import { Link, useNavigate } from "react-router-dom";
import { matches, programs, avatarTone } from "../data/records";
import { Avatar, Badge, DetailLink, EmptyState, RecordsTable, ResponsiveFilters, SearchBox, SectionHeading, SelectField, Toolbar } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";

const statusOptions: [string, string][] = [
  ["all", "All statuses"],
  ["active", "Active"],
  ["pending", "Pending"],
  ["declined", "Declined"],
];
export default function Members({ cards = false }: { cards?: boolean }) {
  const navigate = useNavigate();
  const { members } = useWorkspace();
  const { params, set, query } = useFilters();
  const status = params.get("status") ?? "all";
  const program = params.get("program") ?? "";
  const records = members.filter(
    (member) =>
      (status === "all" || member.status === status) &&
      (!program || program === member.program) &&
      matches(query, member.name, programs[member.program], member.program),
  );
  function openProfile(id: string) {
    const search = new URLSearchParams(params);
    search.set("member", id);
    navigate({ search: search.toString() }, { state: { drawerBack: true }, preventScrollReset: true });
  }

  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <SectionHeading title={cards ? "Member cards" : "Membership records"}>
        <span className="section-note">
          {records.length} {records.length === 1 ? "member" : "members"}
        </span>
      </SectionHeading>
      <Toolbar
        search={
          <SearchBox label="Search members" value={query} onChange={(value) => set("q", value)} />
        }
      >
        <ResponsiveFilters>
          <SelectField
            label="Program"
            value={program}
            options={[["", "All programs"], ...Object.entries(programs)]}
            onChange={(value) => set("program", value)}
          />
          <SelectField
            label="Status"
            value={status}
            options={statusOptions}
            onChange={(value) => set("status", value)}
          />
        </ResponsiveFilters>
      </Toolbar>
      {records.length === 0 ? (
        <EmptyState
          title="No matching members"
          action={
            <Link className="text-link" to={cards ? "/member-view" : "/members"}>
              Clear filters
            </Link>
          }
        >
          Try another name or broaden your filters.
        </EmptyState>
      ) : cards ? (
        <div className="image-grid member-grid">
          {records.map((member) => (
            <button
              key={member.id}
              type="button"
              className="surface member-card"
              aria-label={`View profile for ${member.name}`}
              aria-describedby={`${member.id}-metadata ${member.id}-status`}
              aria-haspopup="dialog"
              onClick={() => openProfile(member.id)}
            >
              <Avatar name={member.name} tone={avatarTone(member.id)} />
              <span id={`${member.id}-status`}><Badge status={member.status} /></span>
              <span className="member-card-identity">
                <strong>{member.name}</strong>
                <span className="event-meta" id={`${member.id}-metadata`}>
                  {member.program}<span className="meta-dot" aria-hidden="true" />Year {member.year}
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <RecordsTable
          name="Member directory"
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
              <DetailLink key="action" kind="member" id={member.id} label={`View profile for ${member.name}`}>
                View profile
              </DetailLink>,
            ],
          }))}
        />
      )}
    </main>
  );
}
