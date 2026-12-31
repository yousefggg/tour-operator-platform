import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tour } from './TourCard';
import { tourService } from '../tourService';
import BookingModal from './BookingModal';
import styles from './TourDetailPage.module.css';

const TourDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchTourDetails = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await tourService.getTourById(id);
        setTour(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Ошибка при загрузке деталей тура');
      } finally {
        setLoading(false);
      }
    };

    fetchTourDetails();
  }, [id]);

  const handleBookingSubmit = async (bookingData: {
    tour_id: string;
    phone: string;
    slots: number;
    date: string;
    comment: string;
    health_info: string;
    payment_method: string;
  }) => {
    await tourService.createBooking({
      tour_id: bookingData.tour_id,
      phone: bookingData.phone,
      slots: bookingData.slots,
      date: bookingData.date,
      comment: bookingData.comment,
      health_info: bookingData.health_info,
      payment_method: bookingData.payment_method
    });

  };

  if (loading) {
    return <div className={styles.centerContainer}><h2>Загрузка информации о туре...</h2></div>;
  }

  if (error || !tour) {
    return (
      <div className={styles.centerContainer}>
        <h2 className={styles.errorText}>{error || 'Тур не найден'}</h2>
        <button onClick={() => navigate('/catalog')} className={styles.exitBtn}>Вернуться в каталог</button>
      </div>
    );
  }

  const includesList = tour.includes ? tour.includes.split(';') : [];
  const formattedPrice = new Intl.NumberFormat('ru-RU').format(tour.price);

  return (
    <div className={styles.pageWrapper}>
      <h1 className={styles.pageTitle}>КАТАЛОГ ТУРОВ</h1>

      <div className={styles.detailCard}>
        <div className={styles.leftColumn}>
          <div className={styles.imageContainer}>
            <img
              src={tour.image_url || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'}
              alt={tour.title}
              className={styles.tourImage}
            />
            <div className={styles.countryBadge}>{tour.country}</div>
          </div>

          <div className={styles.priceRow}>
            <span className={styles.bottomTitle}>{tour.title}</span>
            <span className={styles.priceValue}>{formattedPrice} ₽</span>
          </div>
        </div>

        <div className={styles.rightColumn}>
          <h2 className={styles.mainTitle}>Восхождение на {tour.title}</h2>

          <div className={styles.metaRow}>
            <div className={styles.metaItem}>
              <span className={styles.icon}>📍</span>
              <span className={styles.metaLabel}>Регион:</span>
              <span className={styles.metaValue}>{tour.location}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.icon}>📅</span>
              <span className={styles.metaLabel}>Время года:</span>
              <span className={styles.metaValue}>{tour.season}</span>
            </div>
          </div>

          <div className={styles.sectionBlock}>
            <h3>Описание</h3>
            <p className={styles.descriptionText}>{tour.description || 'Описание временно отсутствует.'}</p>
          </div>

          <div className={styles.sectionBlock}>
            <h3>Что включено</h3>
            <ul className={styles.includesList}>
              {includesList.map((item, index) => (
                <li key={index} className={styles.includesItem}>
                  <span className={styles.checkIcon}>✓</span>{item}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.actionsRow}>
            <button className={styles.bookBtn} onClick={() => setIsBookingOpen(true)}>
              Начать Бронирование
            </button>
            <button onClick={() => navigate('/catalog')} className={styles.exitBtn}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            </button>
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        tourId={tour.id}
        tourTitle={tour.title}
        onSubmitBooking={handleBookingSubmit}
      />
    </div>
  );
};

export default TourDetailPage;