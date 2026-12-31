import { apiFetch } from './client';
const GATEWAY_URL = '/api/v1';

export type RegisterRequestDTO = {
  email: string;
  login: string;
  password: string;
  role?: string;
};
export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}
export type LoginRequestDTO = {
  email: string;
  password: string;
};

export type AuthResponseDTO = {
  token: string;
  role: string;
  login: string;
  refresh: string;
};
export type UserProfileDTO = {
  email: string;
  login: string;
};

export type UpdateProfileDTO = {
  email?: string;
  login?: string;
  password?: string;
};

export const authService = {
  async register(data: RegisterRequestDTO): Promise<void> {
    const payload = {
      ...data,
      role: data.role || 'user'
    };

    const response = await apiFetch(`${GATEWAY_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Ошибка при регистрации через API Gateway');
    }
  },

  async login(data: LoginRequestDTO): Promise<AuthResponseDTO> {
    const response = await apiFetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Неверный логин или пароль');
    }

    return response.json();
    },

  async getProfile(): Promise<UserProfileDTO> {
  const token = localStorage.getItem('token');
  const response = await apiFetch(`${GATEWAY_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Не удалось загрузить данные профиля');
  }
  return response.json();
},

async updateProfile(data: UpdateProfileDTO): Promise<void> {
  const token = localStorage.getItem('token');
  const response = await apiFetch(`${GATEWAY_URL}/auth/update`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Ошибка при обновлении профиля');
  }
  },
  async changePassword(token: string, passwords: ChangePasswordRequest): Promise<void> {

  const response = await apiFetch(`${GATEWAY_URL}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(passwords)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Не удалось изменить пароль');
  }
}
};

export {};