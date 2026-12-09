import { VrAvatarTracker } from "@/components/VrAvatarTracker";

// Every post keeps the portrait docked in the navbar row, as on the home page once scrolled.
export default function PostsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <VrAvatarTracker docked />
      {children}
    </>
  );
}
