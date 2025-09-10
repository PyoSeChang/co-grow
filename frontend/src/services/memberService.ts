const API_BASE_URL = '/api/members';

export interface MemberRegisterRequest {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  company?: string;
}

export interface MemberLoginRequest {
  email: string;
  password: string;
}

export interface MemberResponse {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  phone?: string;
  company?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface LoginResponse {
  token: string;
  member: MemberResponse;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

class MemberService {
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

  async register(data: MemberRegisterRequest): Promise<ApiResponse<MemberResponse>> {
    return this.request<MemberResponse>('/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: MemberLoginRequest): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMember(id: number): Promise<ApiResponse<MemberResponse>> {
    return this.request<MemberResponse>(`/${id}`);
  }

  async getAllMembers(adminEmail: string): Promise<ApiResponse<MemberResponse[]>> {
    return this.request<MemberResponse[]>(`?adminEmail=${encodeURIComponent(adminEmail)}`);
  }

  async updateMemberStatus(id: number, status: string, adminEmail: string): Promise<ApiResponse<MemberResponse>> {
    return this.request<MemberResponse>(`/${id}/status?status=${status}&adminEmail=${encodeURIComponent(adminEmail)}`, {
      method: 'PUT',
    });
  }

  async getRecentMembers(adminEmail: string): Promise<ApiResponse<MemberResponse[]>> {
    return this.request<MemberResponse[]>(`/recent?adminEmail=${encodeURIComponent(adminEmail)}`);
  }
}

export const memberService = new MemberService();