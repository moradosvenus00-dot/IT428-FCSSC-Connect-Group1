import { useFilters } from "../utils/useFilters";
import { events, avatarTone, displayDate } from "../data/records";
import { Avatar, Badge, DetailLink, EmptyState, Icon, RecordsTable, SectionHeading, Segmented, Toolbar } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";

export default function Penalties() {
  const { members, penalties } = useWorkspace();
  const { params, set } = useFilters();
  
  const status = params.get("status") || "pending";
  
  const records = penalties.filter((record) => 
    status === "all" ? true : record.status === status
  );

  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <section className="operational-section">
        <SectionHeading title="Penalty records" />
        <Toolbar>
          <Segmented
            label="Penalty status"
            value={status}
            options={[
              ["pending", "Pending"],
              ["settled", "Settled"],
              ["waived", "Waived"],
              ["all", "All Records"],
            ]}
            onChange={(value) => set("status", value)}
          />
        </Toolbar>
        {records.length ? (
          <RecordsTable
            name="Penalty records"
            columns={["Member", "Event", "Date", "Reason", "Status", "Action"]}
            rows={records.map((record) => {
              const member = members.find(({ id }) => id === record.memberId)!;
              const event = events.find(({ id }) => id === record.eventId);
              
              return {
                id: record.id,
                cells: [
                  <div key="name" className="person-cell">
                    <Avatar name={member.name} tone={avatarTone(member.id)} />
                    <strong>{member.name}</strong>
                  </div>,
                  event?.title,
                  event ? displayDate(event.date) : "N/A",
                  record.reason,
                  <Badge key="status" status={record.status} />,
                  <DetailLink key="action"
                    kind="penalty"
                    id={record.id}
                    label={`${record.status === "pending" ? "Review" : "View"} penalty for ${member.name}`}
                  >
                    {record.status === "pending" ? "Review" : "View record"}
                  </DetailLink>,
                ],
              };
            })}
          />
        ) : (
          <EmptyState
            title="All caught up"
            action={
              <button className="text-link" type="button" onClick={() => set("status", "all")}>
                View all records
                <Icon name="arrow" size={16} />
              </button>
            }
          >
            There are no penalties in this category.
          </EmptyState>
        )}
      </section>
    </main>
  );
}