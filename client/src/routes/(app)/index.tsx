import { createFileRoute } from "@tanstack/react-router";
import { NotesList } from "@/components/notes-list";

export const Route = createFileRoute("/(app)/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-12 py-6">
      <NotesList />
    </div>
  );
}
