const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request<{ token: string; user: unknown }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  async register(email: string, password: string, farmName?: string, location?: string, phone?: string, speciesType?: string, pondArea?: number) {
    const data = await this.request<{ token: string; user: unknown }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, farmName, location, phone, speciesType, pondArea }),
    });
    this.setToken(data.token);
    return data;
  }

  async getCurrentUser() {
    return this.request<unknown>('/auth/me');
  }

  logout() {
    this.setToken(null);
  }

  // Sensors
  async getCurrentSensorReading() {
    return this.request<{
      temperature: number;
      ph: number;
      dissolvedOxygen: number;
      turbidity: number;
      timestamp: string;
    }>('/sensors/current');
  }

  async getSensorHistory(days: number = 1) {
    return this.request<unknown[]>('/sensors/history?days=' + days);
  }

  async getAlerts() {
    return this.request<unknown[]>('/sensors/alerts');
  }

  async simulateSensor() {
    return this.request<{ reading: unknown; alerts: unknown[] }>('/sensors/simulate', {
      method: 'POST',
    });
  }

  // Fish Monitoring
  async getFishDetections(limit: number = 20) {
    return this.request<unknown[]>('/fish/detections?limit=' + limit);
  }

  async getFishLatest() {
    return this.request<unknown>('/fish/latest');
  }

  async simulateFishDetection() {
    return this.request<unknown>('/fish/simulate', {
      method: 'POST',
    });
  }

  async getFishSummary() {
    return this.request<{ normal: number; abnormal: number; disease: number }>('/fish/summary');
  }

  // Video Upload
  async uploadVideo(file: File): Promise<{ id: string; message: string; status: string }> {
    const formData = new FormData();
    formData.append('video', file);

    const headers: HeadersInit = {};
    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}/fish/upload`, {
      method: 'POST',
      body: formData,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  }

  async getVideos(): Promise<unknown[]> {
    return this.request<unknown[]>('/fish/videos');
  }

  async getVideoMetadata(id: string): Promise<unknown> {
    return this.request<unknown>(`/fish/video/${id}/metadata`);
  }

  async getVideoDetections(id: string): Promise<unknown[]> {
    return this.request<unknown[]>(`/fish/video/${id}/detections`);
  }

  async deleteVideo(id: string): Promise<void> {
    await this.request<unknown>(`/fish/video/${id}`, {
      method: 'DELETE',
    });
  }

  // Subsidies
  async getSubsidies() {
    return this.request<unknown[]>('/subsidies/');
  }

  async getSubsidy(id: string) {
    return this.request<unknown>(`/subsidies/${id}`);
  }

  // Settings
  async getSettings() {
    return this.request<unknown>('/settings/');
  }

  async updateSettings(settings: unknown) {
    return this.request<unknown>('/settings/', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // Chatbot
  async sendChatMessage(message: string) {
    return this.request<{ message: string; timestamp: string }>('/chatbot/message', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  async getChatSuggestions() {
    return this.request<string[]>('/chatbot/suggestions');
  }
}

export const api = new ApiService();
