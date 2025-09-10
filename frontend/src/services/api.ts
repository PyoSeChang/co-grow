const API_BASE_URL = '/api';

export interface PageRequest {
  name: string;
  description: string;
}

export interface ProjectInquiryRequest {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  memberId?: number; // 로그인한 사용자의 ID (선택사항)
  projectDescription: string;
  projectType: string;
  projectTypeOther?: string;
  design: string;
  basicFeatures: string[];
  additionalFeatures: string[];
  customFeatures: string[];
  pages: PageRequest[];
  additionalRequests?: string;
}

export interface ProjectInquiryResponse {
  id: number;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  memberId?: number; // 연관된 멤버 ID
  projectDescription: string;
  projectType: string;
  projectTypeOther?: string;
  design: string;
  additionalRequests?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return response.json();
  }

  async createInquiry(data: ProjectInquiryRequest): Promise<ApiResponse<ProjectInquiryResponse>> {
    return this.request<ProjectInquiryResponse>('/inquiries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getInquiry(id: number): Promise<ApiResponse<ProjectInquiryResponse>> {
    return this.request<ProjectInquiryResponse>(`/inquiries/${id}`);
  }

  async getInquiries(page = 0, size = 10, status?: string): Promise<ApiResponse<any>> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    if (status) {
      params.append('status', status);
    }

    return this.request<any>(`/inquiries?${params.toString()}`);
  }

  async getRecentInquiries(): Promise<ApiResponse<ProjectInquiryResponse[]>> {
    return this.request<ProjectInquiryResponse[]>('/inquiries/recent');
  }

  async getAllInquiries(page = 0, size = 10, status?: string): Promise<ApiResponse<any>> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    if (status) {
      params.append('status', status);
    }

    return this.request<any>(`/inquiries?${params.toString()}`);
  }

  async updateInquiryStatus(id: number, status: string): Promise<ApiResponse<ProjectInquiryResponse>> {
    return this.request<ProjectInquiryResponse>(`/inquiries/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }
}

export const apiService = new ApiService();