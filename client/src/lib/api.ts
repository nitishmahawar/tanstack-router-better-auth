import { axiosClient } from "./axios-client";

interface Note {
  id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ListNotesResponse {
  data: Note[];
  nextCursor?: string;
}

export const notesApi = {
  createNote: async (
    title: string,
    content: string
  ): Promise<ApiResponse<Note>> => {
    try {
      const response = await axiosClient.post("/api/notes", { title, content });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to create note");
    }
  },

  getNotes: async (
    limit?: number,
    cursor?: string
  ): Promise<ApiResponse<ListNotesResponse>> => {
    try {
      const response = await axiosClient.get("/api/notes", {
        params: { limit, cursor },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch notes");
    }
  },

  getNoteById: async (id: string): Promise<ApiResponse<Note>> => {
    try {
      const response = await axiosClient.get(`/api/notes/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch note");
    }
  },

  updateNote: async (
    id: string,
    title?: string,
    content?: string
  ): Promise<ApiResponse<Note>> => {
    try {
      const response = await axiosClient.put(`/api/notes/${id}`, {
        title,
        content,
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to update note");
    }
  },

  deleteNote: async (id: string): Promise<ApiResponse<any>> => {
    try {
      const response = await axiosClient.delete(`/api/notes/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to delete note");
    }
  },
};
