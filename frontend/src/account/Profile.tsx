import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { authService } from '../authService';
import { tourService } from '../tourService';
import styles from './Profile.module.css'
import { useNavigate } from 'react-router-dom';

interface Booking {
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

const Profile: React.FC = () => {

const { user, login } = useAuth();

const [activeTab, setActiveTab] = useState<'bookings' | 'settings'>('bookings');

const [bookings, setBookings] = useState<Booking[]>([]);

const [loading, setLoading] = useState(false);

const [oldPassword, setOldPassword] = useState('');
const [newPassword, setNewPassword] = useState('');

const [confirmPassword, setConfirmPassword] = useState('');

const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'bookings') {
      loadBookings();
    }
  }, [activeTab]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await tourService.getUserBookings();
      setBookings(data);
    } catch (error: any) {
      console.error('Ошибка загрузки бронирований:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className={styles.loading}>Загрузка профиля...</div>;

  const handleProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const data = {login:String(fields.get('login')).trim(),email:String(fields.get('email')).trim().toLowerCase()};
    try {
      await authService.updateProfile(data);
      login(localStorage.getItem('token')!, data);
      alert('Данные сохранены');
    } catch {alert('Проверьте имя и почту. Этот адрес может быть уже занят.');}
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      alert('Пожалуйста, заполните все поля паролей');
      return;
    }

    if (newPassword !== confirmPassword) {
      alert('Новый пароль и повтор пароля не совпадают!');
      return;
    }

    if (newPassword.length < 8) {
      alert('Новый пароль должен быть не менее 8 символов');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Вы не авторизованы (токен не найден)');

      await authService.changePassword(token, {
        old_password: oldPassword,
        new_password: newPassword
      });

      setOldPassword('');

      alert('Пароль успешно изменен!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      alert(error.message || 'Ошибка при смене пароля');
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

  return (
    <div className={styles.profileContainer}>
      <div className={styles.leftPanel}>
        <div className={styles.avatarWrapper}><div className={styles.avatarPlaceholder} /></div>
        <h3 className={styles.userName}>{user.login}</h3>
        <p className={styles.userEmail}>{user.email}</p>
        <div className={styles.menuButtons}>
          <button className={`${styles.menuBtn} ${activeTab === 'bookings' ? styles.active : ''}`} onClick={() => setActiveTab('bookings')}>Мои Бронирования</button>
          <button className={`${styles.menuBtn} ${activeTab === 'settings' ? styles.active : ''}`} onClick={() => setActiveTab('settings')}>Настройки</button>
        </div>
      </div>

      <div className={styles.rightPanel}>
        {activeTab === 'bookings' && (
  <div className={styles.bookingsBlock}>
    <h2>МОИ БРОНИРОВАНИЯ</h2>
    {loading ? (
      <div className={styles.placeholderCard}>Загрузка...</div>
    ) : bookings.length === 0 ? (
      <div className={styles.placeholderCard}>У вас пока нет бронирований</div>
    ) : (
      <div className={styles.bookingsList}>
        {bookings.map((booking) => (
          <div key={booking.id} className={styles.bookingCard}>
            <div className={styles.bookingHeader}>
              <h3>{booking.tour_title || 'Тур'}</h3>
              <span className={`${styles.status} ${styles[booking.status]}`}>
                {getStatusText(booking.status)}
              </span>
            </div>

            <div className={styles.bookingBody}>
              <div className={styles.bookingRow}>
                <span className={styles.bookingLabel}>Дата тура</span>
                <span className={styles.bookingValue}>{booking.booking_date}</span>
              </div>
              <div className={styles.bookingRow}>
                <span className={styles.bookingLabel}>Количество человек</span>
                <span className={styles.bookingValue}>{booking.people_count}</span>
              </div>
              <div className={styles.bookingRow}>
                <span className={styles.bookingLabel}>Телефон</span>
                <span className={styles.bookingValue}>{booking.phone_number}</span>
              </div>
              <div className={styles.bookingRow}>
                <span className={styles.bookingLabel}>Способ оплаты</span>
                <span className={styles.bookingValue}>{getPaymentMethodText(booking.payment_method)}</span>
              </div>
              {booking.notes && (
                <div className={styles.bookingRow}>
                  <span className={styles.bookingLabel}>Пожелания</span>
                  <span className={styles.bookingValue}>{booking.notes}</span>
                </div>
              )}
              {booking.medical_info && (
                <div className={styles.bookingRow}>
                  <span className={styles.bookingLabel}>Мед. информация</span>
                  <span className={styles.bookingValue}>{booking.medical_info}</span>
                </div>
              )}
              <div className={styles.bookingRow}>
                <span className={styles.bookingLabel}>Дата бронирования</span>
                <span className={styles.bookingValue}>
                  {new Date(booking.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
            </div>

            <div className={styles.bookingFooter}>
              <p className={styles.price}>{(booking.price || 0) * booking.people_count} ₽</p>
             <button
                className={styles.detailsBtn}
                onClick={() => navigate(`/profile/bookings/${booking.id}`)}
              >
                Подробнее
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}
        {activeTab === 'settings' && (
          <div className={styles.settingsBlock}>
            <h2>Настройки профиля</h2>
            <div className={styles.settingsGrid}>
              <form className={styles.leftFields} onSubmit={handleProfile}>
                <div className={styles.formGroup}><label>Логин</label><input type="text" name="login" defaultValue={user.login} required /></div>
                <div className={styles.formGroup}><label>Почта</label><input type="email" name="email" defaultValue={user.email} required /></div>
                <button className={styles.submitBtn} type="submit">Сохранить данные</button>
              </form>

              <div className={styles.rightFields}>
                <div className={styles.formGroup}>
                  <label>Старый Пароль</label>
                  <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
                </div>
                <div className={styles.formGroup}>
                  <label>Новый пароль</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Новый пароль" />
                </div>
                <div className={styles.formGroup}>
                  <label>Повторите пароль</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Повторите пароль" />
                </div>
              </div>
            </div>
            <button className={styles.submitBtn} onClick={handleChangePassword}>Сменить пароль</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;