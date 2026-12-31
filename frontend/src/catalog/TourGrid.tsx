import React from 'react';
import TourCard, { Tour } from './TourCard';
import styles from './TourGrid.module.css';

interface TourGridProps {
  tours: Tour[];
}

const TourGrid: React.FC<TourGridProps> = ({ tours }) => {
  return (
    <div className={styles.grid}>
      {tours.map((tour) => (
        <TourCard key={tour.id} tour={tour} />
      ))}
    </div>
  );
};

export default TourGrid;