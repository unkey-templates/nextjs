import type { Metadata } from "next";

import { DemoBoard } from "@/components/demo/demo-board";

export const metadata: Metadata = {
  title: "Boards: team projects and issue tracking",
  description:
    "Try the Boards kanban without an account. Drag cards, open tasks, and leave comments on a live demo workspace.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <DemoBoard />;
}
