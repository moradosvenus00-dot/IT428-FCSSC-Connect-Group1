import { Link } from "react-router-dom";
import { eventsPath } from "../data/sections";
import { events, programs, upcomingEvents } from "../data/records";
import { Avatar, Badge, EmptyState, EventMeta, Icon, ImageCard, Metric, SectionHeading } from "../components/WorkspaceUI";
import { useWorkspace } from "../data/workspace";
import AnnouncementList from "../components/AnnouncementList";

export default function Dashboard() {
  const { members, penalties } = useWorkspace();
  const active = members.filter((member) => member.status === "active");
  const pending = members.filter((member) => member.status === "pending");
  const unresolved = penalties.filter((record) => record.status === "review");
  const next = upcomingEvents[0];
  const work = [
    ...pending.map((member) => ({
      id: member.id,
      name: member.name,
      summary: `Membership registration · ${programs[member.program]}`,
      status: "pending" as const,
      link: `/registration?applicant=${member.id}`,
    })),
    ...unresolved.flatMap((record) => {
      const member = members.find(({ id }) => id === record.memberId);
      const event = events.find(({ id }) => id === record.eventId);
      return member && event
        ? [
            {
              id: record.id,
              name: member.name,
              summary: `Attendance penalty · ${event.title}`,
              status: "review" as const,
              link: `/penalties?penalty=${record.id}`,
            },
          ]
        : [];
    }),
  ].slice(0, 3);

  return (
    <main
      className="frame page-content dashboard-content"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <section aria-labelledby="overview-heading">
        <div className="overview-heading">
          <h2 id="overview-heading">Workspace overview</h2>
        </div>
        <div className="metric-grid">
          <Metric value={active.length} label="Active members" to="/members?status=active" />
          <Metric
            value={pending.length}
            label="Pending registrations"
            to="/registration?status=pending"
            attention
          />
          <Metric
            value={upcomingEvents.length}
            label="Upcoming events"
            to={`${eventsPath}?phase=upcoming`}
          />
          <Metric
            value={unresolved.length}
            label="Penalties for review"
            to="/penalties?status=review"
            attention
          />
        </div>
      </section>
      <div className="dashboard-columns">
        <section className="attention-section">
          <SectionHeading title="Needs attention">
            {work.length > 0 && (
              <span className="section-note">
                {work.length} {work.length === 1 ? "item" : "items"} to review
              </span>
            )}
          </SectionHeading>
          {work.length ? (
            <div className="surface attention-list">
              {work.map((item) => (
                <div className="attention-row" key={item.id}>
                  <Avatar
                    name={item.name}
                    tone={item.status === "review" ? "avatar-neutral" : ""}
                  />
                  <div className="attention-person">
                    <h3>{item.name}</h3>
                    <p>{item.summary}</p>
                  </div>
                  <Badge status={item.status} />
                  <Link
                    className="text-link"
                    to={item.link}
                    aria-label={`Review ${item.name}: ${item.summary}`}
                  >
                    Review
                    <Icon name="arrow" size={16} />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="All caught up"
              action={
                <Link className="text-link" to="/registration?status=all">
                  All registrations
                </Link>
              }
            >
              No registrations or penalties need review.
            </EmptyState>
          )}
        </section>
        <section>
          <SectionHeading title="Next event" />
          {next ? (
            <ImageCard photo={next.cover} className="dashboard-event">
              <div className="card-title-row">
                <h3>{next.title}</h3>
                <Badge status={next.status} />
              </div>
              <EventMeta event={next} />
              <Link className="text-link" to={`${eventsPath}?event=${next.id}`}>
                View event
                <Icon name="arrow" size={16} />
              </Link>
            </ImageCard>
          ) : (
            <EmptyState
              title="No upcoming events"
              action={
                <Link className="text-link" to={`${eventsPath}?phase=past`}>
                  Past events
                </Link>
              }
            >
              There are no planned events on the schedule.
            </EmptyState>
          )}
        </section>
      </div>
      <section>
        <SectionHeading title="Latest announcements">
          <Link className="text-link" to="/announcements">
            View all
            <Icon name="arrow" size={16} />
          </Link>
        </SectionHeading>
        <AnnouncementList dashboard />
      </section>
    </main>
  );
}
