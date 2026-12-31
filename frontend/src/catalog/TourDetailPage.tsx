import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { tourService } from '../tourService';
import {
  I,
  Like,
  Loading,
  Notice,
  useLoad,
  picture,
  fallback,
  money,
} from '../ui';
import BookingModal from './BookingModal';
import { useAuth } from '../AuthContext';
const Terrain = React.lazy(() => import('../Terrain'));
export default function TourDetailPage() {
  const { id } = useParams(),
    { data: t, error, retry } = useLoad(() => tourService.getTourById(id!), id);
  const [mode, set] = useState(false),
    [book, open] = useState(false);
  const { isAuthenticated, setIsModalOpen } = useAuth();
  return (
    <div className="wrap page">
      <Link to="/catalog" className="link">
        <I n="back" /> Каталог
      </Link>
      {error ? (
        <Notice error={error} retry={retry} />
      ) : !t ? (
        <Loading />
      ) : (
        <>
          <div className="row heading">
            <h1>{t.title}</h1>
            <Like id={t.id} />
          </div>
          <div className="split">
            <div>
              <div className="panorama">
                {mode ? (
                  <React.Suspense fallback={<span>Загрузка…</span>}>
                    <Terrain seed={t.title.length} />
                  </React.Suspense>
                ) : (
                  <img src={picture(t)} onError={fallback} alt={t.title} />
                )}
                <button className="view3d" onClick={() => set(!mode)}>
                  <I n={mode ? 'close' : 'cube'} />
                  {mode ? 'К фото' : '3D-рельеф'}
                </button>
              </div>
              <div className="details">
                <h3>О маршруте</h3>
                <p>{t.description || t.location}</p>
                {!!t.includes && (
                  <>
                    <h3>Что включено</h3>
                    {t.includes
                      .split(';')
                      .filter(Boolean)
                      .map((v, i) => (
                        <p key={i}>
                          <I n="check" />
                          {v}
                        </p>
                      ))}
                  </>
                )}
                {mode && (
                  <p>
                    Рельеф и линия подъёма служат иллюстрацией. Маршрут
                    уточняйте у гида.
                  </p>
                )}
              </div>
            </div>
            <aside className="box reserve">
              <h2>
                {money(t.price)} <small>/ чел.</small>
              </h2>
              <p>
                <I n="pin" />
                {t.country}, {t.location}
              </p>
              <p>
                <I n="calendar" />
                {t.season}
              </p>
              {t.capacity && (
                <p>
                  <I n="person" />
                  До {t.capacity} участников
                </p>
              )}
              <button
                className="btn"
                onClick={() => {
                  open(true);
                  if (!isAuthenticated) setIsModalOpen(true);
                }}
              >
                Забронировать <I n="arrow" />
              </button>
              <small>
                Без предоплаты. Оператор подтвердит наличие мест после заявки.
              </small>
            </aside>
          </div>
          {book && isAuthenticated && (
            <BookingModal tour={t} close={() => open(false)} />
          )}
        </>
      )}
    </div>
  );
}
