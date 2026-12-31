import { apiFetch } from '../client';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tourService } from '../tourService';
import styles from './BookingDetailPage.module.css';

interface BookingDetail {
  id: string;
  tour_id: string;
  tour_title: string;
  price: number;
  status: string;
  phone_number: string;
  people_count: number;
  booking_date: string;
  notes: string;
  medical_info: string;
  payment_method: string;
  created_at: string;
}

const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      const data = await tourService.getBookingById(id!);
      setBooking(data);
    } catch (error) {
      console.error('Ошибка загрузки бронирования:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'cancelled': return 'Отменено';
      case 'processing': return 'Обрабатывается';
      case 'pending': return 'Ожидает подтверждения';
      case 'approved': return 'Подтверждено';
      case 'rejected': return 'Отклонено';
      default: return status;
    }
  };

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'card': return 'Банковская карта';
      case 'online': return 'СБП';
      case 'cash': return 'Наличные';
      default: return method;
    }
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка...</div>;
  }

  if (!booking) {
    return <div className={styles.error}>Бронирование не найдено</div>;
  }

  return (
    <div className={styles.container}>
      <button onClick={() => navigate(-1)} className={styles.backBtn}>
        ← Назад
      </button>

      <h1 className={styles.title}>Детали бронирования</h1>
      {['pending','approved'].includes(booking.status) && <button onClick={async()=>{if(window.confirm('Отменить бронь?')){const res=await apiFetch('/api/v1/bookings/'+id+'/cancel',{method:'POST'}); if(res.ok) await loadBooking(); else alert('Не удалось отменить бронь');}}}>Отменить бронь</button>}

      {/* БЛОК 1: Информация о туре */}
      <div className={styles.section}>
        <h2>Информация о туре</h2>
        <div className={styles.grid}>
          <div className={styles.field}>
            <span className={styles.label}>Название тура</span>
            <span className={styles.value}>{booking.tour_title || 'Не указано'}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Дата тура</span>
            <span className={styles.value}>{booking.booking_date}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Цена</span>
            <span className={styles.value}>{(booking.price || 0) * booking.people_count} ₽</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Статус</span>
            <span className={`${styles.status} ${styles[booking.status]}`}>
              {getStatusText(booking.status)}
            </span>
          </div>
        </div>
      </div>

      {/* БЛОК 2: Информация о заказе */}
      <div className={styles.section}>
        <h2>Информация о заказе</h2>
        <div className={styles.grid}>
          <div className={styles.field}>
            <span className={styles.label}>Количество человек</span>
            <span className={styles.value}>{booking.people_count}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Телефон</span>
            <span className={styles.value}>{booking.phone_number}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Способ оплаты</span>
            <span className={styles.value}>{getPaymentMethodText(booking.payment_method)}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Дата бронирования</span>
            <span className={styles.value}>
              {new Date(booking.created_at).toLocaleDateString('ru-RU')}
            </span>
          </div>
          {booking.notes && (
            <div className={styles.field}>
              <span className={styles.label}>Пожелания</span>
              <span className={styles.value}>{booking.notes}</span>
            </div>
          )}
          {booking.medical_info && (
            <div className={styles.field}>
              <span className={styles.label}>Медицинская информация</span>
              <span className={styles.value}>{booking.medical_info}</span>
            </div>
          )}
        </div>
      </div>

      {/* БЛОК 3: Билет */}
      {booking.status === 'approved' && <div className={styles.ticket}>
        <div className={styles.ticketHeader}>
          <h2>Билет</h2>
          <span className={styles.ticketStatus}>Электронный билет</span>
        </div>
        <div className={styles.ticketBody}>
          <div className={styles.ticketMain}>
            <div className={styles.ticketField}>
              <span className={styles.ticketLabel}>ID бронирования</span>
              <span className={styles.ticketValue}>{booking.id}</span>
            </div>
            <div className={styles.ticketField}>
              <span className={styles.ticketLabel}>Код подтверждения</span>
              <span className={styles.ticketCode}>
                {booking.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
          </div>
          <div className={styles.ticketFooter}>
            <p>Предъявите этот код при посещении</p>
          </div>
        </div>
      </div>}
    </div>
  );
};

export default BookingDetailPage;