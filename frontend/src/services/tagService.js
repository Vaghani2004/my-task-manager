import api from "./api";

export const tagService = {
  async getTags() {
    const response = await api.get("/tags");
    return response.data.data || [];
  },

  async createTag(payload) {
    const response = await api.post("/tags", payload);
    return response.data.data;
  },

  async updateTag(id, payload) {
    const response = await api.put(`/tags/${id}`, payload);
    return response.data.data;
  },

  async deleteTag(id) {
    const response = await api.delete(`/tags/${id}`);
    return response.data;
  },

  async attachToTask(taskId, tagId) {
    const response = await api.post(`/tasks/${taskId}/tags`, { tag_id: tagId });
    return response.data.data || [];
  },

  async detachFromTask(taskId, tagId) {
    const response = await api.delete(`/tasks/${taskId}/tags/${tagId}`);
    return response.data.data || [];
  },
};
