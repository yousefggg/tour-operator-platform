import { Link } from 'react-router-dom';
import { I, Like, money, picture, fallback } from '../ui';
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
  capacity?: number;
}
export default function TourCard({ tour: t }: { tour: Tour }) {
  return (
    <article className="trip">
      <Link to={'/catalog/' + t.id}>
        <div className="frame">
          <img
            loading="lazy"
            src={picture(t)}
            data-index={t.title.length}
            alt={t.title}
            onError={fallback}
          />
          <span className="region">
            <I n="pin" s={15} />
            {t.country}
          </span>
        </div>
        <div className="tripInfo">
          <h3>{t.title}</h3>
          <p>
            {t.location} · {t.season}
          </p>
          <div className="row">
            <strong>
              {money(t.price)} <small>/ чел.</small>
            </strong>
            <I n="diagonal" />
          </div>
        </div>
      </Link>
      <Like id={t.id} />
    </article>
  );
}
