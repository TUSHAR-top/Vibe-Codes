import type { Book, BookPage, PhotoMetadata, Project, TemplateDefinition, TravelStory } from '../../../shared/types';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export function assetUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `API Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface UploadResponse {
  photos: PhotoMetadata[];
  ai_summary: {
    images_uploaded: number;
    duplicates_removed: number;
    blurred_removed: number;
    best_photos_selected: number;
    average_quality: number;
  };
  errors: Array<{ filename: string; error: string }>;
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  getTemplates: () => request<TemplateDefinition[]>('/templates'),
  getProjects: () => request<Project[]>('/projects'),
  getProject: (id: string) => request<Project & { book_id?: string | null; latest_ai_result?: Record<string, unknown> | null }>(`/projects/${id}`),
  createProject: (data: {
    name: string;
    trip_name: string;
    destination: string;
    start_date: string;
    end_date: string;
    travel_type: string;
    template_id: string;
    page_size: string;
  }) => request<Project>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  deleteProject: (id: string) => request<{ status: string }>(`/projects/${id}`, { method: 'DELETE' }),
  getProjectPhotos: (projectId: string) => request<PhotoMetadata[]>(`/projects/${projectId}/photos`),
  deletePhoto: (photoId: string) => request<{ status: string }>(`/photos/${photoId}`, { method: 'DELETE' }),
  uploadPhotos: async (
    projectId: string,
    files: File[],
    onProgress?: (pct: number) => void
  ): Promise<UploadResponse> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('project_id', projectId);
      files.forEach((f) => formData.append('files', f));

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE_URL}/upload`);
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && onProgress) {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText) as UploadResponse);
        } else {
          reject(new Error(xhr.responseText || `Upload failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error during upload'));
      xhr.send(formData);
    });
  },
  generateLayout: (projectId: string, templateId?: string, pageSize?: string) =>
    request<Book>('/generate-layout', {
      method: 'POST',
      body: JSON.stringify({ project_id: projectId, template_id: templateId, page_size: pageSize }),
    }),
  generateStory: (projectId: string, bookId?: string) =>
    request<{ project_id: string; story: TravelStory }>('/generate-story', {
      method: 'POST',
      body: JSON.stringify({ project_id: projectId, book_id: bookId }),
    }),
  getBooks: () => request<Array<Book & { destination?: string; cover_image?: string; page_count?: number }>>('/books'),
  getBook: (bookId: string) => request<Book>(`/books/${bookId}`),
  updateBook: (bookId: string, payload: { title?: string; pages?: BookPage[]; story?: TravelStory }) =>
    request<Book>(`/books/${bookId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  generatePdf: (bookId: string, dpi = 300) =>
    request<{ book_id: string; pdf_url: string }>('/generate-pdf', {
      method: 'POST',
      body: JSON.stringify({ book_id: bookId, dpi }),
    }),
  getAdminOverview: () => request<Record<string, unknown>>('/admin/overview'),
  getOrders: () => request<Array<Record<string, unknown>>>('/orders'),
  createOrder: (bookId: string, format = 'Hardcover Classic', quantity = 1) =>
    request<Record<string, unknown>>('/orders', {
      method: 'POST',
      body: JSON.stringify({ book_id: bookId, format, quantity }),
    }),
};
