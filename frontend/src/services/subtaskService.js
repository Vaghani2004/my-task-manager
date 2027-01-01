import api from "./api";

export const subtaskService = {
  async getSubtasks(taskId) {
    const response = await api.get(`/tasks/${taskId}/subtasks`);
    return response.data;
  },

  async createSubtask(taskId, payload) {
    const response = await api.post(`/tasks/${taskId}/subtasks`, payload);
    return response.data;
  },

  async updateSubtask(taskId, subtaskId, payload) {
    const response = await api.put(
      `/tasks/${taskId}/subtasks/${subtaskId}`,
      payload,
    );
    return response.data;
  },

  async deleteSubtask(taskId, subtaskId) {
    const response = await api.delete(`/tasks/${taskId}/subtasks/${subtaskId}`);
    return response.data;
  },
};
