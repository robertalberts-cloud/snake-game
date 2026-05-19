import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Snake · Pub Night",
};

export default function SnakeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
