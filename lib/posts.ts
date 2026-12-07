export interface BlogPost {
  slug: string;
  week: string;
  title: string;
  date: string;
  status: "published" | "upcoming";
  summary: string;
  sections?: { heading: string; paragraphs: string[] }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "hello-mixed-reality",
    week: "Week 00",
    title: "Setting up the journal",
    date: "2026-12-07",
    status: "published",
    summary: "A static Next.js blog on GitHub Pages, and a portrait that looks where you point.",
    sections: [
      {
        heading: "Why this blog exists",
        paragraphs: [
          "This is where I document lectures, lab prototypes, and design experiments for the Virtual & Mixed Reality course in the M1 Interaction, Graphics & Design programme at IP Paris.",
        ],
      },
      {
        heading: "The portrait",
        paragraphs: [
          "The portrait on the home page is a 5×5 grid of head angles. The cursor position picks a point on that grid, and the four nearest angles are blended on a canvas, so the head turns continuously instead of snapping between poses.",
        ],
      },
      {
        heading: "What comes next",
        paragraphs: [
          "Weekly notes, sketches, and demos as the course moves from perception and locomotion to mixed-reality prototyping.",
        ],
      },
    ],
  },
  {
    slug: "spatial-perception-presence",
    week: "Week 01",
    title: "Perception, stereopsis & presence",
    date: "Upcoming",
    status: "upcoming",
    summary: "Depth cues, binocular disparity, latency, and what makes a virtual space feel inhabited.",
  },
  {
    slug: "spatial-interaction-locomotion",
    week: "Week 02",
    title: "Selection, manipulation & locomotion",
    date: "Upcoming",
    status: "upcoming",
    summary: "Raycasting, hand tracking, teleportation comfort, and spatial affordances.",
  },
  {
    slug: "mixed-reality-prototype",
    week: "Week 03",
    title: "Passthrough & mixed reality prototyping",
    date: "Upcoming",
    status: "upcoming",
    summary: "Scene understanding, anchors, and spatial UI over the physical world.",
  },
];

export function getPublishedPosts(): BlogPost[] {
  return BLOG_POSTS.filter((post) => post.status === "published");
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
