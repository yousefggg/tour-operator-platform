import { apiFetch } from '../client';
import React, { useState } from 'react';
import styles from './AdminCatalog.module.css';

type AddTourPageProps = {
  onCancel: () => void;
  onSaveSuccess: () => void;
};

const AddTourPage: React.FC<AddTourPageProps> = ({ onCancel, onSaveSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [included, setIncluded] = useState('');
  const [season, setSeason] = useState('');
  const [price, setPrice] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newTourData = {
      title,
      description,
      includes: included,
      season,
      price: Number(price),
      country,
      location: region,
      image_url: imageUrl
    };

    const token = localStorage.getItem('token');

    try {
      const response = await apiFetch(`/api/v1/admin/tours`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTourData)
      });

      if (!response.ok) throw new Error('Не удалось создать тур');

      alert('Тур успешно добавлен!');
      onSaveSuccess();
    } catch (error: any) {
      alert(error.message || 'Ошибка при создании');
    }
  };

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      <h2 className={styles.formTitle}>Добавление нового тура</h2>

      <div className={styles.formGrid}>
        {/* Левая колонка */}
        <div className={styles.formColumn}>
          <div className={styles.inputGroup}>
            <label>Название</label>
            <input className={styles.formInput} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Описание</label>
            <textarea rows={8} className={styles.formTextarea} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Что включено</label>
            <textarea rows={8} className={styles.formTextarea} value={included} onChange={(e) => setIncluded(e.target.value)} required />
          </div>
        </div>
        <div className={styles.formColumn}>
          <div className={styles.inputGroup}>
            <label>Сезон</label>
            <input className={styles.formInput} value={season} onChange={(e) => setSeason(e.target.value)} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Цена</label>
            <input className={styles.formInput} value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Страна</label>
            <input className={styles.formInput} value={country} onChange={(e) => setCountry(e.target.value)} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Регион</label>
            <input className={styles.formInput} value={region} onChange={(e) => setRegion(e.target.value)} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Адрес Изображения</label>
            <input className={styles.formInput} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} required />
          </div>

          <div className={styles.actionsRow}>
            <button type="button" className={styles.cancelBtn} onClick={onCancel}>Отмена</button>
            <button type="submit" className={styles.saveBtn}>Сохранить</button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default AddTourPage;