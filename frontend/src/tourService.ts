import { apiFetch } from './client';
import { Tour } from './catalog/TourCard';

const GATEWAY_URL = process.env.REACT_APP_GATEWAY_URL || '/api/v1';

export interface CreateBookingInput {
  tour_id: string;
  phone: string;
  slots: number;
  date: string;
  comment: string;
  health_info: string;
  payment_method: string;
}

export const tourService = {
  async getAllTours(): Promise<Tour[]> {
    const response = await apiFetch(`${GATEWAY_URL}/tours`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || 'Не удалось загрузить туры с сервера',
      );
    }

    return response.json();
  },

  async getTourById(id: string): Promise<Tour> {
    const response = await apiFetch(`${GATEWAY_URL}/tours/${id}`);
    if (!response.ok) {
      throw new Error('Не удалось загрузить информацию о туре');
    }
    return response.json();
  },
  async createBooking(data: CreateBookingInput, key: string): Promise<any> {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error(
        'Для бронирования тура необходимо авторизоваться в системе',
      );
    }

    const requestBody = {
      tour_id: data.tour_id,
      phone_number: data.phone,
      people_count: data.slots,
      booking_date: data.date,
      notes: data.comment,
      medical_info: data.health_info,
      payment_method: data.payment_method,
    };

    const response = await apiFetch(`${GATEWAY_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Idempotency-Key': key,
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new Error(
        result.message ||
          'Ошибка при отправке заявки. Проверьте раздел бронирований.',
      );
    return result;
  },
  async getUserBookings(): Promise<any[]> {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('Необходимо авторизоваться');
    }

    const response = await apiFetch(`${GATEWAY_URL}/bookings`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Не удалось загрузить бронирования');
    }

    return response.json();
  },
  async getBookingById(id: string): Promise<any> {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('Необходимо авторизоваться');
    }

    const response = await apiFetch(`${GATEWAY_URL}/bookings/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Не удалось загрузить бронирование');
    }

    return response.json();
  },
};
