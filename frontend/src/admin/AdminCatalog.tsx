import { apiFetch } from '../client';
import React, { useState, useEffect } from 'react';
import styles from './AdminCatalog.module.css';
import EditTourPage from './EditTourPage';
import AddTourPage from './AddTourPage';

type Tour = {
  id: string | number;
  title: string;
  country: string;
  location: string;
  season: string;
  price: number | string;
  description?: string;
  includes?: string;
  image_url?: string;
};

const AdminCatalog: React.FC = () => {

  const [view, setView] = useState<'list' | 'edit' | 'add'>('list');
  const [tours, setTours] = useState<Tour[]>([]);
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingTourId, setLoadingTourId] = useState<string | number | null>(null);

  const fetchToursFromDB = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/v1/tours', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Ошибка при получении списка туров');
      const data = await response.json();
      setTours(Array.isArray(data) ? data : data.tours || []);
    } catch (err: any) {
      console.error('Ошибка fetch списка:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToursFromDB();
  }, []);

  const handleEditClick = async (tourId: string | number) => {
    try {
      setLoadingTourId(tourId);
      const token = localStorage.getItem('token');

      const response = await apiFetch(`/api/v1/tours/${tourId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Не удалось получить полную информацию о туре');

      const fullTourData = await response.json();
      setSelectedTour(fullTourData);
      setView('edit');
    } catch (error: any) {
      alert(error.message || 'Ошибка загрузки карточки тура');
    } finally {
      setLoadingTourId(null);
    }
  };

  const handleBackToList = () => {
    setSelectedTour(null);
    setView('list');
  };

  const handleSaveSuccess = () => {
    handleBackToList();
    fetchToursFromDB();
  };

  if (loading) {
    return (
      <div className={styles.catalogContainer}>
        <p style={{ textAlign: 'center', fontSize: '18px', marginTop: '40px' }}>
          Синхронизация с базой данных...
        </p>
      </div>
    );
  }

  return (
    <div className={styles.catalogContainer}>
      {view === 'list' ? (
        <>
          <button className={styles.addTourBtn} onClick={() => setView('add')}>
            Добавить Тур в Каталог
          </button>

          <div className={styles.tourList}>
            {tours.map((tour, index) => (
              <div key={tour.id} className={styles.tourCard}>
                <div className={styles.tourInfoLeft}>
                  <span className={styles.tourIndex}>[{index + 1}]</span>
                  <div className={styles.tourMeta}>
                    <h3 className={styles.tourTitle}>{tour.title}</h3>
                    <div className={styles.tagRow}>
                      <span>📍 {tour.country || 'Локация'}, {tour.location || 'Регион не указан'}</span>
                      <span className={styles.tagDivider}>|</span>
                      <span>📅 Сезон: {tour.season}</span>
                      <span className={styles.tagDivider}>|</span>
                      <span>💰 {Number(tour.price).toLocaleString('ru-RU')} ₽</span>
                    </div>
                  </div>
                </div>

                <div className={styles.tourInfoRight}>
                  <span className={styles.tourId}>ID: {String(tour.id).slice(0, 8)}...</span>
                  <button
                    className={styles.editBtn}
                    onClick={() => handleEditClick(tour.id)}
                    disabled={loadingTourId !== null}
                  >
                    {loadingTourId === tour.id ? 'Загрузка...' : 'Отредактировать'}
                  </button>
                  <button className={styles.editBtn} onClick={async()=>{
                    if(!window.confirm('Скрыть тур из каталога? Существующие заявки сохранятся.')) return;
                    const res=await apiFetch('/api/v1/tours/'+tour.id,{method:'DELETE'});
                    if(res.ok) await fetchToursFromDB();
                    else alert('Не удалось убрать тур из каталога');
                  }}>В архив</button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : view === 'edit' && selectedTour ? (
        <EditTourPage
          tour={selectedTour}
          onCancel={handleBackToList}
          onSaveSuccess={handleSaveSuccess}
        />
      ) : (
        <AddTourPage
          onCancel={handleBackToList}
          onSaveSuccess={handleSaveSuccess}
        />
      )}
    </div>
  );
};

export default AdminCatalog;