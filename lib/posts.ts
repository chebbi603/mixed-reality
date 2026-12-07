export interface BlogPost {
  slug: string;
  week: string;
  title: string;
  accentWord?: string;
  date: string;
  readTime: string;
  category: "Setup" | "Lecture" | "Lab" | "Prototype";
  status: "published" | "upcoming";
  summary: string;
  tags: string[];
  sections?: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "hello-mixed-reality",
    week: "Week 00",
    title: "Setting up the Mixed Reality Journal",
    accentWord: "Mixed Reality",
    date: "2026-12-07",
    readTime: "2 min read",
    category: "Setup",
    status: "published",
    summary:
      "Initializing the course blog with a static Next.js pipeline on GitHub Pages and a 9-angle cursor-tracking VR portrait.",
    tags: ["Next.js", "GitHub Pages", "Spatial UI", "Gaze Tracking"],
    sections: [
      {
        heading: "Why this blog exists",
        paragraphs: [
          "This space documents my weekly lectures, lab prototypes, and design experiments for the Virtual & Mixed Reality course in the M1 Interaction, Graphics & Design programme at IP Paris.",
          "Rather than treating course logs as static slides, every post lives here in the open—built with the same editorial typography, dark time-of-day palettes, and tactile cursor interactions as chebbimedayoub.com.",
        ],
      },
      {
        heading: "The cursor-tracking VR avatar",
        paragraphs: [
          "The portrait in the hero is composed from nine directional studio angles arranged in a 3×3 yaw/pitch grid (up-left through down-right). As your pointer moves across the viewport, a damped spring tracks the vector from the portrait center to the cursor and blends instantaneously into the matching gaze cell.",
          "Subtle 3D perspective tilt and a visor specular reflection reinforce the sense of physical head orientation without heavy WebGL overhead—keeping the site lightweight and instant to load on GitHub Pages.",
        ],
      },
      {
        heading: "What comes next",
        paragraphs: [
          "Each week I will publish notes, interaction sketches, hardware takeaways, and live demos as the class progresses from spatial perception and locomotion to full mixed-reality prototyping.",
        ],
      },
    ],
  },
  {
    slug: "spatial-perception-presence",
    week: "Week 01",
    title: "Perception, Stereopsis & Presence",
    date: "Upcoming",
    readTime: "—",
    category: "Lecture",
    status: "upcoming",
    summary:
      "Notes on depth cues, binocular disparity, latency budgets, and what makes a virtual space feel inhabited.",
    tags: ["Perception", "Presence", "Optics"],
  },
  {
    slug: "spatial-interaction-locomotion",
    week: "Week 02",
    title: "3D Selection, Manipulation & Locomotion",
    date: "Upcoming",
    readTime: "—",
    category: "Lab",
    status: "upcoming",
    summary:
      "Hands-on experiments with raycasting, direct hand tracking, teleportation comfort, and spatial affordances.",
    tags: ["Hand Tracking", "Locomotion", "UX"],
  },
  {
    slug: "mixed-reality-prototype",
    week: "Week 03",
    title: "Passthrough & Mixed Reality Prototyping",
    date: "Upcoming",
    readTime: "—",
    category: "Prototype",
    status: "upcoming",
    summary:
      "Bridging physical space and digital layers with scene understanding, anchors, and human-centered spatial UI.",
    tags: ["Passthrough", "Anchors", "Prototyping"],
  },
];

export function getPublishedPosts(): BlogPost[] {
  return BLOG_POSTS.filter((post) => post.status === "published");
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
