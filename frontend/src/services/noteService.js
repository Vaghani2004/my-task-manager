import api from "./api";

export const noteService = {
  async getNotes(params = {}) {
    const response = await api.get("/notes", { params });
    return response.data.data || [];
  },

  async createNote(payload) {
    const response = await api.post("/notes", payload);
    return response.data.data;
  },

  async updateNote(id, payload) {
    const response = await api.put(`/notes/${id}`, payload);
    return response.data.data;
  },

  async togglePin(id) {
    const response = await api.post(`/notes/${id}/toggle-pin`);
    return response.data.data;
  },

  async deleteNote(id) {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },
};
