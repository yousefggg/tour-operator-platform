import { Link } from 'react-router-dom';
import TourCard, { Tour } from '../catalog/TourCard';
import { I, Loading, Notice } from '../ui';
export default function Catalog({
  data,
  error,
  retry,
}: {
  data?: Tour[];
  error: string;
  retry: () => void;
}) {
  const featured = ['Эльбрус', 'Монблан', 'Маттерхорн', 'Каракорум'].flatMap(
    (n) => data?.filter((t) => t.title === n) || [],
  );
  return (
    <section className="wrap section">
      <div className="row heading">
        <h2>Популярные маршруты</h2>
        <Link className="link" to="/catalog">
          Все туры <I n="arrow" />
        </Link>
      </div>
      {error ? (
        <Notice error={error} retry={retry} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="cards">
          {Array.from(new Set([...featured, ...data]))
            .slice(0, 4)
            .map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
        </div>
      )}
    </section>
  );
}
