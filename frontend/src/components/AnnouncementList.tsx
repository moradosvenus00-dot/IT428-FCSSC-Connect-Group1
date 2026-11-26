import { announcements, displayDate } from "../data/records";
import { DetailLink } from "./WorkspaceUI";

export default function AnnouncementList({ dashboard = false }: { dashboard?: boolean }) {
  return (
    <div className={`surface announcement-list${dashboard ? " announcement-previews" : ""}`}>
      {announcements.map((item) => (
        <article className="announcement-item" key={item.id}>
          <time dateTime={item.date}>{displayDate(item.date)}</time>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
          <DetailLink kind="announcement" id={item.id} label={`Read announcement: ${item.title}`}>
            Read announcement
          </DetailLink>
        </article>
      ))}
    </div>
  );
}
