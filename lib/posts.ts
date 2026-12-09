// Journal index. Each post is its own page at app/posts/<slug>/page.tsx; add it here to list it.
export interface Post {
  slug: string;
  title: string;
  date: string;
  cover: string; // under public/, shown on the journal card
  summary: string;
}

export const POSTS: Post[] = [
  {
    slug: "vr-collisions",
    title: "Shut out of the room",
    date: "2026-12-07",
    cover: "/posts/vr-collisions/reach.jpg",
    summary:
      "Two ways a VR user collides with the real world, one with people and one with objects, and how I would design each of them out.",
  },
];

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

// ViewTransition share map: card → article morphs on the way in only (Link transitionTypes).
export const OPEN_POST = { "nav-forward": "morph", default: "none" };

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug)!;

export function formatPostDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
