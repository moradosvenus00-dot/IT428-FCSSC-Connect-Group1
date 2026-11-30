export type MemberStatus = "active" | "pending" | "declined";
export type Member = {
  id: string;
  name: string;
  email: string;
  program: keyof typeof programs;
  year: number;
  status: MemberStatus;
  declineReason?: string;
};

export const programs = {
  BSIT: "BS Information Technology",
  BSCS: "BS Computer Science",
  BSIS: "BS Information Systems",
};

export const initialMembers: Member[] = [
  {
    id: "mem-001",
    name: "Alex Rivera",
    email: "alex.rivera@example.edu",
    program: "BSIT",
    year: 2,
    status: "active",
  },
  {
    id: "mem-002",
    name: "Sam Cruz",
    email: "sam.cruz@example.edu",
    program: "BSCS",
    year: 3,
    status: "active",
  },
  {
    id: "mem-003",
    name: "Taylor Santos",
    email: "taylor.santos@example.edu",
    program: "BSIS",
    year: 1,
    status: "pending",
  },
];

export const demoDate = "2026-11-26";
export const events = [
  {
    id: "act-001",
    title: "Computing Community Forum",
    date: "2026-10-16",
    venue: "Campus Hall",
    status: "completed",
    cover: "campus-hall",
    description: "A student forum for sharing ideas and discussing the computing community.",
    roster: ["mem-001", "mem-002"],
  },
  {
    id: "act-002",
    title: "Peer Learning Session",
    date: "2026-12-04",
    venue: "Learning Lab",
    status: "planned",
    cover: "learning-lab",
    description:
      "A collaborative learning session for students to share what they know and learn from one another.",
    roster: ["mem-001", "mem-002"],
  },
] as const;

export type CouncilEvent = (typeof events)[number];
export function attendanceEvent(search: string): CouncilEvent {
  const eventId = new URLSearchParams(search).get("event");
  return events.find(({ id }) => id === eventId) ?? events[0];
}
export const upcomingEvents = events.filter(
  (event) => event.date >= demoDate && event.status === "planned",
);
export const isUpcoming = (event: CouncilEvent) => upcomingEvents.some(({ id }) => event.id === id);
export type AttendanceStatus = "present" | "absent";
export type Marks = Record<string, AttendanceStatus | undefined>;
export const initialAttendance: Record<string, Marks> = {
  "act-001": { "mem-001": "present", "mem-002": "absent" },
};

export type Penalty = {
  id: string;
  memberId: string;
  eventId: string;
  reason: string;
  status: "pending" | "settled" | "waived";
};
export const initialPenalties: Penalty[] = [
  {
    id: "pen-001",
    memberId: "mem-002",
    eventId: "act-001",
    reason: "Unexcused absence",
    status: "pending",
  },
];

export const announcements = [
  {
    id: "ann-002",
    title: "Upcoming Events and Activities",
    date: "2026-11-10",
    body: "Check upcoming FCSSC event schedules and venues.",
    eventId: "act-002",
  },
  {
    id: "ann-001",
    title: "Membership Registration and Fee",
    date: "2026-10-01",
    body: "Complete registration and contact FCSSC officers for membership fee and payment details.",
    eventId: null,
  },
];

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Manila",
});
export const displayDate = (date: string) => longDate.format(new Date(`${date}T00:00:00Z`));
export const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
export const matches = (query: string, ...values: string[]) =>
  values.some((value) => value.toLowerCase().includes(query.trim().toLowerCase()));

export const avatarTone = (id: string) => (id === "mem-002" ? "avatar-neutral" : "");