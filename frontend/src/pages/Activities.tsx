import { useFilters } from "../utils/useFilters";
import { events, isUpcoming, matches } from "../data/records";
import { Badge, DetailLink, EmptyState, EventMeta, ImageCard, SearchBox, Segmented, Toolbar } from "../components/WorkspaceUI";

export default function Events() {
  const { params, set, query } = useFilters();
  const phase = params.get("phase") === "past" ? "past" : "upcoming";
  const visible = events.filter(
    (event) =>
      (phase === "upcoming" ? isUpcoming(event) : !isUpcoming(event)) &&
      matches(query, event.title, event.venue),
  );
  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <Toolbar
        search={
          <SearchBox label="Search events" value={query} onChange={(value) => set("q", value)} />
        }
      >
        <Segmented
          label="Event timing"
          value={phase}
          options={[
            ["upcoming", "Upcoming"],
            ["past", "Past"],
          ]}
          onChange={(value) => set("phase", value)}
        />
      </Toolbar>
      {visible.length ? (
        <div className="image-grid">
          {visible.map((event) => (
            <ImageCard key={event.id} photo={event.cover} className="event-card">
              <div className="card-title-row">
                <h2>{event.title}</h2>
                <Badge status={event.status} />
              </div>
              <EventMeta event={event} />
              <DetailLink kind="event" id={event.id} label={`View event: ${event.title}`}>
                View event
              </DetailLink>
            </ImageCard>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching events"
          action={
            <button className="text-link" type="button" onClick={() => set("q", "")}>
              Clear search
            </button>
          }
        >
          Try another event name or venue.
        </EmptyState>
      )}
    </main>
  );
}
