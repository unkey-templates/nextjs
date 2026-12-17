import { NotFoundState } from "@/components/route-states";

export default function NotFound() {
  return (
    <NotFoundState
      title="Workspace not found"
      body="You may not be a member, or the link no longer matches a workspace."
    />
  );
}
