import { createContext, useContext, useEffect, useState } from "react";
import {
  initialAttendance,
  initialMembers,
  initialPenalties,
  type AttendanceStatus,
  type Marks,
  type MemberStatus,
} from "./records";

export function useWorkspaceState() {
  const [members, setMembers] = useState(initialMembers);
  const [penalties, setPenalties] = useState(initialPenalties);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [draft, setDraft] = useState<{ eventId: string; marks: Marks } | null>(null);
  const [toast, setToast] = useState<{ text: string } | null>(null);
  const notify = (text: string) => setToast({ text });

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function reviewMember(id: string, status: MemberStatus, declineReason?: string) {
    setMembers((previous) =>
      previous.map((member) =>
        member.id === id && member.status === "pending"
          ? { ...member, status, declineReason }
          : member,
      ),
    );
    notify(status === "active" ? "Registration approved." : "Registration declined.");
  }

  function resolvePenalty(id: string) {
    setPenalties((previous) =>
      previous.map((record) => (record.id === id ? { ...record, status: "resolved" } : record)),
    );
    notify("Penalty marked resolved.");
  }

  function markAttendance(eventId: string, memberId: string, status: AttendanceStatus | undefined) {
    const saved = attendance[eventId] ?? {};
    setDraft((current) => {
      const marks = {
        ...(current?.eventId === eventId ? current.marks : saved),
        [memberId]: status,
      };
      return Object.keys(marks).some((id) => marks[id] !== saved[id]) ? { eventId, marks } : null;
    });
  }

  function saveAttendance() {
    if (!draft) return;
    setAttendance((previous) => ({ ...previous, [draft.eventId]: draft.marks }));
    setDraft(null);
    notify("Attendance changes saved.");
  }

  return {
    members,
    penalties,
    attendance,
    draft,
    toast,
    clearToast: () => setToast(null),
    reviewMember,
    resolvePenalty,
    markAttendance,
    saveAttendance,
    discardAttendance: () => setDraft(null),
  };
}

export const Workspace = createContext<ReturnType<typeof useWorkspaceState> | null>(null);

export function useWorkspace() {
  const state = useContext(Workspace);
  if (!state) throw new Error("Workspace provider is missing");
  return state;
}
