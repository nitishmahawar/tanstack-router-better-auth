import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";

interface NoteCardProps {
  note: {
    id: string;
    title: string;
    content: string;
    userId: string; // Add userId
    createdAt: string;
    updatedAt: string;
  };
  onEdit: (note: {
    id: string;
    title: string;
    content: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
  }) => void;
  onDelete: (noteId: string) => void;
}

export const NoteCard = ({ note, onEdit, onDelete }: NoteCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{note.title}</CardTitle>
        <CardDescription>{note.content}</CardDescription>
      </CardHeader>
      <CardFooter className="flex justify-between">
        <span className="text-xs text-muted-foreground">
          {format(new Date(note.createdAt), "PPP")}
        </span>
        <div className="gap-2 flex">
          <Button variant="outline" size="icon" onClick={() => onEdit(note)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onDelete(note.id)}
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};
