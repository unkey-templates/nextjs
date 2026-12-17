import { NotFoundState } from "@/components/route-states";

export default function NotFound() {
  return (
    <NotFoundState
      title="That page is not on the board"
      body="The link may be stale, or the workspace may belong to another team."
    />
  );
}
