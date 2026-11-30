import { useWorkspace } from "../data/workspace";
import { displayDate, events } from "../data/records";
import { Link } from "react-router-dom";

export default function MemberPortal() {
  // Kunin ang data mula sa shared workspace
  const { members, penalties, attendance } = useWorkspace();
  
  // I-assume natin na si Alex Rivera (mem-001) ang naka-login
  const currentUser = members.find(m => m.id === "mem-001")!; 
  
  const myPenalties = penalties.filter(p => p.memberId === currentUser.id);
  const myAttendance = attendance["act-001"]?.[currentUser.id] || "Unmarked";

  return (
    <main className="frame page-content workspace-page" id="main-content">
      <div className="p-4">
        <h1 className="mb-2">Welcome, {currentUser.name}!</h1>
        <p className="text-muted mb-4">This is your personal student portal. You can only see your own records here.</p>

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <div className="surface p-3">
              <h3 className="h5">My Profile</h3>
              <p><strong>Program:</strong> {currentUser.program} - Year {currentUser.year}</p>
              <p><strong>Status:</strong> {currentUser.status}</p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="surface p-3">
              <h3 className="h5">My Attendance (Latest)</h3>
              <p><strong>Computing Community Forum:</strong> {myAttendance}</p>
            </div>
          </div>
        </div>

        <div className="surface p-3 mb-4">
          <h3 className="h5">Upcoming Activities</h3>
          <ul className="list-unstyled">
            {events.filter(e => e.status === "planned").map(event => (
              <li key={event.id} className="mb-2">
                <strong>{event.title}</strong> - {displayDate(event.date)} at {event.venue}
              </li>
            ))}
          </ul>
        </div>

        <div className="surface p-3">
          <h3 className="h5">My Penalties</h3>
          {myPenalties.length > 0 ? (
            <ul className="list-unstyled">
              {myPenalties.map(p => (
                <li key={p.id} className="mb-2">
                  <strong>{p.reason}</strong> - Status: {p.status}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">You have no penalties. Keep it up!</p>
          )}
        </div>
      </div>
    </main>
  );
}