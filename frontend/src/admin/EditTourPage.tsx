import { apiFetch } from '../client';
import React, { useState } from 'react';
import styles from './AdminCatalog.module.css';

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

type EditTourPageProps = {
  tour: any;
  onCancel: () => void;
  onSaveSuccess: () => void;
};

const EditTourPage: React.FC<EditTourPageProps> = ({ tour, onCancel, onSaveSuccess }) => {
  const [title, setTitle] = useState(tour.title || '');
  const [country, setCountry] = useState(tour.country || '');
  const [description, setDescription] = useState(tour.description || '');
  const [included, setIncluded] = useState(tour.includes || '');
  const [season, setSeason] = useState(tour.season || '');
  const [price, setPrice] = useState(String(tour.price || ''));
  const [region, setRegion] = useState(tour.location || '');
  const [imageUrl, setImageUrl] = useState(tour.image_url || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const updatedTourData = {
      title,
      country,
      description,
      includes: included,
      season,
      price: isNaN(Number(price)) ? price : Number(price),
      location: region,
      image_url: imageUrl
    };

    const token = localStorage.getItem('token');

    try {
      const response = await apiFetch(`/api/v1/tours/${tour.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedTourData)
      });

      if (!response.ok) throw new Error('Не удалось обновить данные тура на сервере');

      alert('Изменения успешно сохранены!');
      onSaveSuccess();
    } catch (error: any) {
      alert(error.message || 'Произошла ошибка при сохранении');
    }
  };

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      <h2 className={styles.formTitle}>Редактирование тура</h2>

      <div className={styles.formGrid}>
        {/* Левая колонка */}
        <div className={styles.formColumn}>
          <div className={styles.inputGroup}>
            <label>Название</label>
            <input
              type="text"
              className={styles.formInput}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Страна</label>
            <input
              type="text"
              className={styles.formInput}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Описание</label>
            <textarea
              rows={8}
              className={styles.formTextarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Что включено</label>
            <textarea
              rows={8}
              className={styles.formTextarea}
              value={included}
              onChange={(e) => setIncluded(e.target.value)}
              required
            />
          </div>
        </div>
        <div className={styles.formColumn}>
          <div className={styles.inputGroup}>
            <label>Сезон</label>
            <input
              type="text"
              className={styles.formInput}
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Цена</label>
            <input
              type="text"
              className={styles.formInput}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Регион</label>
            <input
              type="text"
              className={styles.formInput}
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              required
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Адрес Изображения</label>
            <input
              type="text"
              className={styles.formInput}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              required
            />
          </div>
        </div>
      </div>

      <div className={styles.actionsRow}>
        <button type="button" className={styles.cancelBtn} onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className={styles.saveBtn}>
          Сохранить
        </button>
      </div>
    </form>
  );
};

export default EditTourPage;