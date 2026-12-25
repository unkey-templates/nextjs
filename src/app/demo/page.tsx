import type { Metadata } from "next";

import { DemoBoard } from "@/components/demo/demo-board";

export const metadata: Metadata = {
  title: "Live demo",
  description: "Drag cards, open tasks, and leave comments on a live demo workspace. No account needed.",
  alternates: { canonical: "/" },
};

export default function DemoPage() {
  return <DemoBoard />;
}
