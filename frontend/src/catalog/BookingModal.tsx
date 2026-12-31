import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './BookingModal.module.css';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tourId: string;
  tourTitle: string;
  onSubmitBooking: (bookingData: any) => Promise<void>;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, tourId, tourTitle, onSubmitBooking }) => {
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [slots, setSlots] = useState('');
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');
  const [healthInfo, setHealthInfo] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!date) {
      setError('Пожалуйста, выберите дату');
      return;
    }

    if (!paymentMethod) {
      setError('Пожалуйста, выберите способ оплаты');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const bookingData = {
        tour_id: tourId,
        phone,
        slots: Number(slots),
        date,
        comment,
        health_info: healthInfo,
        payment_method: paymentMethod
      };

      await onSubmitBooking(bookingData);
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Ошибка при отправке заявки');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoToProfile = () => {
    onClose();
    navigate('/profile');
  };

  const handleClose = () => {
    setPhone('');
    setSlots('');
    setDate('');
    setComment('');
    setHealthInfo('');
    setPaymentMethod('');
    setIsSuccess(false);
    setError(null);
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>

        {!isSuccess ? (
          <>
            <h2 className={styles.modalTitle}>Бронирование тура</h2>
            <p className={styles.tourSubtitle}>{tourTitle}</p>

            {error && <div className={styles.errorBanner}>{error}</div>}

            <form onSubmit={handleSubmit} className={styles.form}>
              <input
                type="tel"
                placeholder="Введите номер телефона"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Укажите количество человек"
                value={slots}
                onChange={(e) => setSlots(e.target.value)}
                min="1"
                required
              />

              <div className={styles.dateInputContainer}>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <input
                type="text"
                placeholder="Укажите свои пожелания"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />

              <input
                type="text"
                placeholder="Укажите информацию о травмах и противопоказаниях"
                value={healthInfo}
                onChange={(e) => setHealthInfo(e.target.value)}
              />

              <div className={styles.selectContainer}>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                >
                  <option value="" disabled hidden>Выберите способ оплаты</option>
                  <option value="card">Банковская карта</option>
                  <option value="online">СБП</option>
                  <option value="cash">Наличными в офисе</option>
                </select>
              </div>

              <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                <span>{isSubmitting ? 'Отправка...' : 'Оставить Заявку'}</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </button>
            </form>
          </>
        ) : (
          <div className={styles.successContainer}>
            <h2 className={styles.modalTitle}>Бронирование тура</h2>
            <p className={styles.tourSubtitle}>{tourTitle}</p>

            <p className={styles.successText}>
              Поздравляю, вы успешно оставили заявку на данный тур, в ближайшее время с вами свяжется наш оператор для оплаты и уточнения всех деталей
            </p>

            <button onClick={handleGoToProfile} className={styles.submitBtn}>
              <span>Перейти в Профиль</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 5l7 7m0 0l-7 7m7-7H3"/>
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;