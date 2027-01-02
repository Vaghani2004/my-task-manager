import api from "./api";

export const attachmentService = {
  async getAttachments(taskId) {
    const response = await api.get(`/tasks/${taskId}/attachments`);
    return response.data.data || [];
  },

  async uploadAttachment(taskId, file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post(`/tasks/${taskId}/attachments`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  },

  async downloadAttachment(taskId, attachment) {
    const response = await api.get(
      `/tasks/${taskId}/attachments/${attachment.id}/download`,
      {
        responseType: "blob",
      },
    );
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", attachment.original_name);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async getPreviewBlobUrl(taskId, attachmentId, mimeType) {
    const response = await api.get(
      `/tasks/${taskId}/attachments/${attachmentId}/preview`,
      {
        responseType: "blob",
      },
    );
    return window.URL.createObjectURL(
      new Blob([response.data], { type: mimeType }),
    );
  },

  async deleteAttachment(taskId, attachmentId) {
    const response = await api.delete(
      `/tasks/${taskId}/attachments/${attachmentId}`,
    );
    return response.data;
  },
};
