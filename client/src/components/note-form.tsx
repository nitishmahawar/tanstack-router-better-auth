import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; // Explicitly import Textarea
import { notesApi } from "@/lib/api";
import { toast } from "sonner";
import { Spinner } from "@/components/spinner";

const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  content: z.string().min(1, { message: "Content is required." }),
});

type NoteFormValues = z.infer<typeof formSchema>;

interface NoteFormProps {
  initialData?: {
    id?: string;
    title: string;
    content: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const NoteForm = ({
  initialData,
  onSuccess,
  onCancel,
}: NoteFormProps) => {
  const form = useForm<NoteFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      title: "",
      content: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  const onSubmit = async (values: NoteFormValues) => {
    try {
      if (initialData?.id) {
        await notesApi.updateNote(initialData.id, values.title, values.content);
        toast.success("Note updated successfully!");
      } else {
        await notesApi.createNote(values.title, values.content);
        toast.success("Note created successfully!");
      }
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || "Something went wrong.");
    }
  };

  const isLoading = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Note title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea placeholder="Note content" {...field} rows={5} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end space-x-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Spinner className="mr-2 h-4 w-4" />}
            {initialData?.id ? "Save Changes" : "Create Note"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
