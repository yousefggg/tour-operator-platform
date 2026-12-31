import React from 'react';
import styles from './Pagination.module.css';
import arrowLeft from '../assets/arrowLeft.svg';
import arrowRight from '../assets/arrowRight.svg';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className={styles.paginationWrapper}>
      <div className={styles.container}>

        <button
          className={styles.arrowIconButton}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <img src={arrowLeft} alt="Prev" className={styles.arrowIcon} />
        </button>
        <div className={styles.pagesList}>
          {pageNumbers.map((number) => (
            <button
              key={number}
              className={`${styles.pageBtn} ${currentPage === number ? styles.activePage : ''}`}
              onClick={() => onPageChange(number)}
            >
              {number}
            </button>
          ))}
        </div>
        <button
          className={styles.arrowIconButton}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <img src={arrowRight} alt="Next" className={styles.arrowIcon} />
        </button>

      </div>
    </div>
  );
};

export default Pagination;