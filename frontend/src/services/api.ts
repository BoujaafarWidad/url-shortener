import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export interface CreateUrlRequest {
  originalUrl: string;
}

export interface CreateUrlResponse {
  shortUrl: string;
  originalUrl: string;
  shortCode: string;
  createdAt: string;
  clickCount: number;
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const urlApi = {
  async createShortUrl(originalUrl: string): Promise<CreateUrlResponse> {
    const response = await api.post<CreateUrlResponse>("/api/urls", {
      originalUrl,
    });
    return response.data;
  },
};

export default api;
