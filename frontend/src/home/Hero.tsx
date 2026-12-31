import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { I, photo } from '../ui';
import type { Tour } from '../catalog/TourCard';
const Terrain = React.lazy(() => import('../Terrain'));
const slides = [
  { title: 'Маттерхорн', height: '4 478', pic: 1 },
  { title: 'Эльбрус', height: '5 642', pic: 2 },
  { title: 'Монблан', height: '4 806', pic: 4 },
];
export default function Hero({ tours }: { tours: Tour[] }) {
  const [i, change] = useState(0),
    [model, show] = useState(false),
    ref = useRef<HTMLElement>(null);
  const item = slides[i],
    tour = tours.find((t) => t.title === item.title);
  useEffect(() => {
    const el = ref.current!;
    const move = () => {
      if (
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        window.scrollY < el.offsetHeight
      )
        el.style.setProperty('--zoom', String(1 + window.scrollY / 6500));
    };
    window.addEventListener('scroll', move, { passive: true });
    return () => window.removeEventListener('scroll', move);
  }, []);
  return (
    <section ref={ref} className={'hero slide' + i + (model ? ' model' : '')}>
      <img key={i} className="summit" alt="" src={photo(item.pic)} />
      <div className="shade" />
      <div className="mist" />
      {model && (
        <React.Suspense fallback={<div className="landscape" />}>
          <Terrain seed={i + 1} />
        </React.Suspense>
      )}
      <div className="wrap stage">
        <div className="slogan">
          <div className="eyebrow">
            <i />
            Горные экспедиции
          </div>
          <h1>
            Выше
            <br />
            облаков<span>.</span>
          </h1>
          <p>
            Путешествия в горы с опытными гидами.
            <br />
            От первых троп до больших вершин.
          </p>
          <Link className="btn" to="/catalog">
            Выбрать тур <I n="arrow" s={22} />
          </Link>
        </div>
        {!model && (
          <Link
            className="marker"
            key={item.title}
            to={
              tour
                ? '/catalog/' + tour.id
                : '/catalog?q=' + encodeURIComponent(item.title)
            }
          >
            <i />
            <span>
              <strong>{item.title}</strong>
              <small>{item.height} м</small>
            </span>
          </Link>
        )}
        <div className="controls row">
          <div className="row arrows">
            <button
              className="round"
              aria-label="Предыдущая вершина"
              onClick={() => change((i + 2) % 3)}
            >
              <I n="back" />
            </button>
            <button
              className="round"
              aria-label="Следующая вершина"
              onClick={() => change((i + 1) % 3)}
            >
              <I n="arrow" />
            </button>
            <b>0{i + 1}</b>
            <div className="track">
              <i style={{ transform: 'translateX(' + 100 * i + '%)' }} />
            </div>
            03
          </div>
          <button
            className="view3d"
            aria-pressed={model}
            onClick={() => show(!model)}
          >
            <I n={model ? 'close' : 'cube'} />
            {model ? 'К фото' : '3D-рельеф'}
          </button>
        </div>
      </div>
    </section>
  );
}
