import { useFilters } from "../utils/useFilters";
import { events, avatarTone } from "../data/records";
import { Avatar, Badge, DetailLink, EmptyState, EventContext, Icon, RecordsTable, SectionHeading, Segmented, Toolbar } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";

export default function Penalties() {
  const { members, penalties } = useWorkspace();
  const { params, set } = useFilters();
  const status = params.get("status") === "all" ? "all" : "review";
  const event = events[0];
  const unresolved = penalties.filter(
    (record) => record.eventId === event.id && record.status === "review",
  ).length;
  const records = penalties.filter((record) => status === "all" || record.status === "review");
  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <EventContext event={event}>
        <p className="context-count">{unresolved} for review</p>
      </EventContext>
      <section className="operational-section">
        <SectionHeading title="Penalty records" />
        <Toolbar>
          <Segmented
            label="Penalty status"
            value={status}
            options={[
              ["review", "For review"],
              ["all", "All records"],
            ]}
            onChange={(value) => set("status", value)}
          />
        </Toolbar>
        {records.length ? (
          <RecordsTable
            name="Penalty records"
            columns={["Member", "Event", "Reason", "Status", "Action"]}
            rows={records.map((record) => {
              const member = members.find(({ id }) => id === record.memberId)!;
              return {
                id: record.id,
                cells: [
                  <div key="name" className="person-cell">
                    <Avatar name={member.name} tone={avatarTone(member.id)} />
                    <strong>{member.name}</strong>
                  </div>,
                  events.find(({ id }) => id === record.eventId)?.title,
                  record.reason,
                  <Badge key="status" status={record.status} />,
                  <DetailLink key="action"
                    kind="penalty"
                    id={record.id}
                    label={`${record.status === "review" ? "Review" : "View"} penalty for ${member.name}`}
                  >
                    {record.status === "review" ? "Review" : "View record"}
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
                All records
                <Icon name="arrow" size={16} />
              </button>
            }
          >
            There are no penalties waiting for review.
          </EmptyState>
        )}
      </section>
    </main>
  );
}
