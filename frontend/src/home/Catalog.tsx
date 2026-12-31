import {tourService} from '../tourService';
import type {Tour} from '../catalog/TourCard';
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Catalog.module.css';

import image1 from "../assets/image1.svg";
import elbrus from "../assets/Elbrus.svg";
import fudzi from "../assets/fudzi.svg";
import alp from "../assets/alp.svg";
import karakum from "../assets/karakum.svg";

const Catalog: React.FC = () => {
  const navigate = useNavigate();

  const [catalog,setCatalog] = React.useState<Tour[]>([]);
  React.useEffect(()=>{
    tourService.getAllTours().then(setCatalog).catch(()=>setCatalog([]));
  },[]);
  const previews: Record<string,string> = {'Эльбрус':elbrus,'Фудзияма':fudzi,'Альпы':alp,'Каракум':karakum};
  const tours = catalog.slice(0,4).map(t=>({
    id:t.id, name:t.title, country:t.country,
    img:previews[t.title] || t.image_url, price:t.price.toLocaleString('ru-RU')+' ₽'
  }));

  return (
    <section className={styles.catalog}>
      <div
        className={styles.promoCard}
        style={{ backgroundImage: `url(${image1})` }}
      >
        <div className={styles.promoOverlay} />

        <div className={styles.promoContent}>
          <h2 className={styles.promoTitle}>Почувствуй мощь незыблемых хребтов</h2>
          <p className={styles.promoDesc}>
            EverRidge ведёт тебя к вершинам, где природа раскрывает свою истинную силу и величие
          </p>
        </div>

        <Link to="/catalog" className={styles.promoBtn}>
          Перейти в Каталог
        </Link>
      </div>

      <div className={styles.grid}>
        {tours.map((tour) => (
          <div
            key={tour.id}
            className={styles.tourCard}
            onClick={() => navigate(`/catalog/${tour.id}`)}
          >
            <div className={styles.imageWrapper}>
              <img src={tour.img} alt={tour.name} className={styles.tourImage} />
              <div className={styles.badge}>
                <span>📍 {tour.country}</span>
              </div>
            </div>
            <div className={styles.info}>
              <span className={styles.tourName}>{tour.name}</span>
              <span className={styles.price}>{tour.price}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Catalog;