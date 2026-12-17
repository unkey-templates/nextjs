import { NotFoundState } from "@/components/route-states";

export default function NotFound() {
  return (
    <NotFoundState title="Task not found" body="The task may have been removed, or it lives in another project." />
  );
}
