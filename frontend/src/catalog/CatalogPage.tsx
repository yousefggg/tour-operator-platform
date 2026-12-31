import React, { useState, useMemo, useEffect } from 'react';
import styles from './CatalogPage.module.css';
import FilterBlock from './FilterBlock';
import Pagination from './Pagination';
import TourGrid from './TourGrid';
import { Tour } from './TourCard'
import { tourService } from '../tourService';

const CatalogPage: React.FC = () => {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    region: 'Любой',
    season: 'Любое',
    price: 'Любая'
  });

  const [currentPage, setCurrentPage] = useState(1);
  const toursPerPage = 12;

  useEffect(() => {
    const fetchTours = async () => {
      try {
        setLoading(true);
        const data = await tourService.getAllTours();
        setTours(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Ошибка при загрузке туров');
      } finally {
        setLoading(false);
      }
    };

    fetchTours();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const filteredTours = useMemo(() => {
    return tours.filter(tour => {
      const matchRegion = filters.region === 'Любой' || tour.country === filters.region;
      const matchSeason = filters.season === 'Любое' || tour.season === filters.season;

      let matchPrice = true;

      const priceNum = tour.price;

      if (filters.price === 'до 100 000') {
        matchPrice = priceNum < 100000;
      } else if (filters.price === '100 000 - 200 000') {
        matchPrice = priceNum >= 100000 && priceNum <= 200000;
      } else if (filters.price === 'от 200 000') {
        matchPrice = priceNum > 200000;
      }

      return matchRegion && matchSeason && matchPrice;
    });
  }, [tours, filters]);

  const totalPages = Math.ceil(filteredTours.length / toursPerPage);
  const indexOfLastTour = currentPage * toursPerPage;
  const indexOfFirstTour = indexOfLastTour - toursPerPage;
  const currentToursPage = filteredTours.slice(indexOfFirstTour, indexOfLastTour);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return <div className={styles.centerContainer}><h2>Загрузка каталога туров...</h2></div>;
  }

  if (error) {
    return <div className={styles.centerContainer}><h2 className={styles.errorText}>{error}</h2></div>;
  }

  return (
    <div className={styles.pageWrapper}>
      <h1 className={styles.title}>КАТАЛОГ ТУРОВ</h1>
      <section className={styles.filterSection}>
        <FilterBlock tours={tours} filters={filters} setFilters={setFilters} />
      </section>
      <main className={styles.tourGridSection}>
        {currentToursPage.length > 0 ? (
          <TourGrid tours={currentToursPage} />
        ) : (
          <div className={styles.noTours}>По вашему запросу туров не найдено</div>
        )}
      </main>
      <footer className={styles.paginationSection}>
        {filteredTours.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </footer>
    </div>
  );
};

export default CatalogPage;