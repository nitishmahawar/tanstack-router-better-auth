import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { zValidator } from "@/lib/zod-validator";
import type { Session, User } from "better-auth";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";

const app = new Hono<{ Variables: { user: User; session: Session } }>().use(
  async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });

    if (!session) {
      throw new HTTPException(401, { message: "Unauthorized" });
    }

    c.set("user", session.user);
    c.set("session", session.session);
    return next();
  }
);

const createNoteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
});

const updateNoteSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  content: z.string().min(1, "Content is required").optional(),
});

const listNotesSchema = z.object({
  limit: z
    .string()
    .transform(Number)
    .default(10)
    .refine((val) => val > 0, "Limit must be positive")
    .optional(),
  cursor: z.string().optional(),
});

// Create Note
app.post("/", zValidator("json", createNoteSchema), async (c) => {
  const { title, content } = c.req.valid("json");
  const userId = c.get("user").id;

  try {
    const note = await prisma.note.create({
      data: {
        title,
        content,
        userId,
      },
    });
    return c.json(
      { success: true, message: "Note created successfully", data: note },
      201
    );
  } catch (error) {
    throw new HTTPException(500, { message: "Failed to create note" });
  }
});

// List Notes with Cursor Pagination
app.get("/", zValidator("query", listNotesSchema), async (c) => {
  const { limit, cursor } = c.req.valid("query");
  const userId = c.get("user").id;

  try {
    const notes = await prisma.note.findMany({
      take: limit ? limit + 1 : 11, // Fetch one more to check if there's a next page
      where: { userId },
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: "desc" }, // Order by creation date in descending order
    });

    const hasNextPage = notes.length > (limit || 10);
    const data = hasNextPage ? notes.slice(0, -1) : notes;
    const nextCursor = hasNextPage ? data[data.length - 1]?.id : undefined;

    return c.json({
      success: true,
      message: "Notes fetched successfully",
      data: { data, nextCursor },
    });
  } catch (error) {
    throw new HTTPException(500, { message: "Failed to fetch notes" });
  }
});

// Get Note by ID
app.get("/:id", async (c) => {
  const id = c.req.param("id");
  const userId = c.get("user").id;

  try {
    const note = await prisma.note.findUnique({
      where: { id, userId },
    });

    if (!note) {
      throw new HTTPException(404, { message: "Note not found" });
    }

    return c.json({
      success: true,
      message: "Note fetched successfully",
      data: note,
    });
  } catch (error) {
    throw new HTTPException(500, { message: "Failed to fetch note" });
  }
});

// Update Note
app.put("/:id", zValidator("json", updateNoteSchema), async (c) => {
  const id = c.req.param("id");
  const userId = c.get("user").id;
  const { title, content } = c.req.valid("json");

  try {
    const note = await prisma.note.update({
      where: { id, userId },
      data: { title, content },
    });

    return c.json({
      success: true,
      message: "Note updated successfully",
      data: note,
    });
  } catch (error) {
    throw new HTTPException(500, { message: "Failed to update note" });
  }
});

// Delete Note
app.delete("/:id", async (c) => {
  const id = c.req.param("id");
  const userId = c.get("user").id;

  try {
    await prisma.note.delete({
      where: { id, userId },
    });

    return c.json({ success: true, message: "Note deleted successfully" });
  } catch (error) {
    throw new HTTPException(500, { message: "Failed to delete note" });
  }
});

export default app;
