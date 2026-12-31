import React from 'react';
import { Link } from 'react-router-dom'; // Импортируем Link для переходов без перезагрузки
import styles from './TourCard.module.css';

export interface Tour {
  id: string;
  title: string;
  location: string;
  country: string;
  season: string;
  price: number;
  image_url: string;
  description?: string;
  includes?: string;
}

interface TourCardProps {
  tour: Tour;
}

const TourCard: React.FC<TourCardProps> = ({ tour }) => {
  const formattedPrice = new Intl.NumberFormat('ru-RU').format(tour.price);

  return (
    <Link to={`/catalog/${tour.id}`} className={styles.cardLink}>
      <div className={styles.tourCard}>
        <div className={styles.imageWrapper}>
          <img
            src={tour.image_url || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'}
            alt={tour.title}
            className={styles.tourImage}
          />
          <div className={styles.badge}>
            <span>{tour.country}</span>
          </div>
        </div>
        <div className={styles.info}>
          <h3 className={styles.tourName}>{tour.title}</h3>
          <span className={styles.price}>{formattedPrice} ₽</span>
        </div>
      </div>
    </Link>
  );
};

export default TourCard;