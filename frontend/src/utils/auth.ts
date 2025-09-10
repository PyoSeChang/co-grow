export interface User {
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

export const getStoredUser = (): User | null => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const getStoredToken = (): string | null => {
  return localStorage.getItem('token');
};

export const isLoggedIn = (): boolean => {
  return !!(getStoredUser() && getStoredToken());
};

export const isAdmin = (): boolean => {
  const user = getStoredUser();
  return user?.role === 'admin';
};

export const logout = (): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

export const requireAuth = (): User => {
  const user = getStoredUser();
  if (!user || !getStoredToken()) {
    throw new Error('로그인이 필요합니다');
  }
  return user;
};

export const requireAdmin = (): User => {
  const user = requireAuth();
  if (user.role !== 'admin') {
    throw new Error('관리자 권한이 필요합니다');
  }
  return user;
};