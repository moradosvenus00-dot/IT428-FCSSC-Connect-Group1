export const eventsPath = "/activities";

export const primarySections = [
  { path: "/", title: "Dashboard", icon: "dashboard", children: [] },
  {
    path: "/memberships",
    title: "Memberships",
    icon: "members",
    children: [
      { path: "/registration", title: "Membership Registrations" },
      { path: "/members", title: "Member Directory" },
      { path: "/member-view", title: "Member View" },
    ],
  },
  {
    path: "/activities",
    title: "Activities",
    icon: "activities",
    children: [
      { path: eventsPath, title: "Events" },
      { path: "/attendance", title: "Attendance" },
      { path: "/penalties", title: "Penalties" },
    ],
  },
  { path: "/announcements", title: "Announcements", icon: "announcements", children: [] },
] as const;

export const destinationOrder: readonly string[] = primarySections.flatMap((section) =>
  section.children.length ? section.children.map((child) => child.path) : [section.path],
);

export function pageInfo(path: string) {
  const pathname = path.replace(/\/+$/, "") || "/";
  const childPages = primarySections.flatMap((section) =>
    section.children.map((child) => ({ ...child, parent: section })),
  );
  const child = childPages.find((page) => page.path === pathname);
  const section = child?.parent ?? primarySections.find((item) => item.path === pathname) ?? primarySections[0];
  return { section, child, title: child?.title ?? section.title };
}
