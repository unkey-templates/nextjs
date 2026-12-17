import { NotFoundState } from "@/components/route-states";

export default function NotFound() {
  return (
    <NotFoundState
      title="Project not found"
      body="This project is not in the workspace, or you do not have access to it."
    />
  );
}
