import { SectionHeading } from "../components/WorkspaceUI";
import AnnouncementList from "../components/AnnouncementList";

export default function Announcements() {
  return (
    <main
      className="frame page-content workspace-page"
      id="main-content"
      aria-labelledby="page-heading"
    >
      <SectionHeading title="Published announcements" />
      <AnnouncementList />
    </main>
  );
}
