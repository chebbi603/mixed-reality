// Journal index. Each post is its own page at app/posts/<slug>/page.tsx; add it here to list it.
export interface Post {
  slug: string;
  title: string;
  date: string;
  week: number;
  cover: string; // under public/, shown on the journal card
  summary: string;
}

export const POSTS: Post[] = [
  {
    slug: "vr-collisions",
    title: "Shut out of the room",
    date: "2026-12-07",
    week: 1,
    cover: "/posts/vr-collisions/reach.jpg",
    summary:
      "Two ways a VR user collides with the real world, one with people and one with objects, and how I would design each of them out.",
  },
  {
    slug: "perceptual-vr",
    title: "A cue that follows",
    date: "2026-12-09",
    week: 2,
    cover: "/posts/perceptual-vr/cover.jpg",
    summary:
      "Two papers where a non-visual cue changes during the VR experience: spoken cockpit guidance that follows the pilot's workload, and ultrasound touch that follows the scene.",
  },
];

// Journal order is the course week, earliest first.
export function postsByWeek() {
  return [...POSTS].sort((a, b) => a.week - b.week);
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug)!;

export function formatPostDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
