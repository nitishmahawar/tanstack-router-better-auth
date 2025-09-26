import { useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { notesApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NoteForm } from "./note-form";
import { NoteCard } from "./note-card";
import { DeleteNoteAlert } from "./delete-note-alert";
import { Spinner } from "@/components/spinner";

interface Note {
  id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export const NotesList = () => {
  // Re-evaluating types for NoteCardProps
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ["notes"],
    queryFn: async ({ pageParam }: { pageParam?: string }) => {
      // Explicitly define pageParam type
      const response = await notesApi.getNotes(10, pageParam);
      if (!response.success) {
        throw new Error(response.message);
      }
      return response.data;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined,
  });

  const allNotes = data?.pages.flatMap((page) => page.data) || [];

  const handleNewNoteClick = () => {
    setEditingNote(null);
    setIsFormOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setIsFormOpen(true);
  };

  const handleDeleteNote = (noteId: string) => {
    setDeletingNoteId(noteId);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingNote(null);
    queryClient.invalidateQueries({ queryKey: ["notes"] });
  };

  const handleDeleteSuccess = () => {
    setDeletingNoteId(null);
    queryClient.invalidateQueries({ queryKey: ["notes"] });
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingNote(null);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-48">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center text-red-500">
        Error loading notes: {error?.message}
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={handleNewNoteClick}>Create New Note</Button>
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingNote ? "Edit Note" : "Create New Note"}
            </DialogTitle>
          </DialogHeader>
          <NoteForm
            initialData={editingNote || undefined}
            onSuccess={handleFormSuccess}
            onCancel={handleFormCancel}
          />
        </DialogContent>
      </Dialog>

      {deletingNoteId && (
        <DeleteNoteAlert
          noteId={deletingNoteId}
          isOpen={!!deletingNoteId}
          onClose={() => setDeletingNoteId(null)}
          onSuccess={handleDeleteSuccess}
        />
      )}

      {allNotes.length === 0 ? (
        <div className="text-center text-muted-foreground">
          No notes found. Create one to get started!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 masonry">
          {allNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={handleEditNote}
              onDelete={handleDeleteNote}
            />
          ))}
        </div>
      )}

      {hasNextPage && (
        <div className="flex justify-center mt-8">
          <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
            {isFetchingNextPage && <Spinner className="mr-2 h-4 w-4" />}
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};
