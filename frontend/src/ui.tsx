import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { tourService } from './tourService';
import type { Tour } from './catalog/TourCard';

const icons: Record<string, string> = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  diagonal: 'M5 19 19 5M6 5h13v13',
  heart: 'M12 21 3.6 12.5C-2 6 6 0 12 6.5 18 0 26 6 20.4 12.5Z',
  pin: 'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  peak: 'M1 20 9 5l4 7 3-5 7 13ZM6 11l3 2 2-2',
  cube: 'M12 2 2 7v10l10 5 10-5V7ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
  menu: 'M3 7h18M3 16h18',
  close: 'M5 5l14 14M5 19 19 5',
  plus: 'M4 12h16M12 4v16',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',
  calendar: 'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 8 0 0 1 16 0',
  chat: 'M21 11a9 9 0 0 1-13 8l-5 2 1.5-5A9 9 0 1 1 21 11ZM8 10h8m-8 4h5',
  check: 'M4 12l5 5L20 6',
  globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7ZM13 15h4v4h-4Z',
  grid: 'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  list: 'M3 5h18M3 12h18M3 19h18',
  bars: 'M4 20v-4m6 4V10m6 10V4m5 16V1',
  down: 'M5 9l7 7 7-7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
};
export function I({
  n,
  s = 20,
  fill = false,
}: {
  n: string;
  s?: number;
  fill?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[n]} />
    </svg>
  );
}
export function Brand() {
  return (
    <Link className="brand" to="/">
      <svg width="43" height="33" viewBox="0 0 48 36" fill="currentColor">
        <path d="M0 32 19 2l9 14-4 6-5-9L7 32zm12 0 7-11 4 6L34 9l14 23H30l4-6h3l-3-5-7 11Z" />
      </svg>
      EverRidge
    </Link>
  );
}
export const money = (x: number) => x.toLocaleString('ru-RU') + ' ₽';
export const dateText = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
export const status: Record<string, string> = {
  pending: 'На рассмотрении',
  approved: 'Подтверждено',
  cancelled: 'Отменено',
  rejected: 'Отклонено',
  processing: 'Обрабатывается',
  rejecting: 'Отклоняется',
  cancelling: 'Отменяется',
};
export const payment: Record<string, string> = {
  card: 'Банковская карта',
  cash: 'Наличные в офисе',
  online: 'СБП',
};
export type Booking = {
  id: string;
  tour_id: string;
  tour_title: string;
  status: string;
  booking_date: string;
  phone_number: string;
  people_count: number;
  price: number;
  total_price: number;
  payment_method: string;
  email: string;
  notes: string;
  medical_info: string;
  created_at: string;
};
export function Layer({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="layer">
        <button aria-label="Закрыть" className="round close" onClick={close}>
          <I n="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Notice({
  error,
  retry,
}: {
  error: string;
  retry?: () => void;
}) {
  return (
    <div className="notice" role="alert">
      {error}
      {retry && (
        <button className="link" onClick={retry}>
          Повторить
        </button>
      )}
    </div>
  );
}
export function useLoad<T>(fn: () => Promise<T>, key = '') {
  const [data, set] = useState<T>(),
    [error, fail] = useState(''),
    [version, refresh] = useState(0);
  useEffect(() => {
    let alive = true;
    fail('');
    set(undefined);
    fn()
      .then((v) => {
        if (alive) set(v);
      })
      .catch((e) => {
        if (alive) fail(e.message || 'Нет соединения');
      });
    return () => {
      alive = false;
    };
  }, [key, version]);
  return { data, error, retry: () => refresh((i) => i + 1), set };
}
let inflight: Promise<Tour[]> | undefined;
export function useTours() {
  return useLoad(
    () =>
      inflight ??
      (inflight = tourService.getAllTours().finally(() => {
        inflight = undefined;
      })),
  );
}
const key = () =>
  'everridge.likes.' + (localStorage.getItem('user_email') || 'guest');
export function useLikes() {
  const read = (): string[] => {
    try {
      return JSON.parse(localStorage.getItem(key()) || '[]');
    } catch {
      return [];
    }
  };
  const [ids, set] = useState(read),
    k = key();
  useEffect(() => {
    const update = () => set(read());
    update();
    window.addEventListener('likes', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('likes', update);
      window.removeEventListener('storage', update);
    };
  }, [k]);
  return {
    ids,
    toggle: (id: string) => {
      const a = read();
      localStorage.setItem(
        k,
        JSON.stringify(a.includes(id) ? a.filter((x) => x !== id) : [...a, id]),
      );
      window.dispatchEvent(new Event('likes'));
    },
  };
}
export function Like({ id }: { id: string }) {
  const { ids, toggle } = useLikes(),
    on = ids.includes(id);
  return (
    <button
      aria-pressed={on}
      aria-label={on ? 'Удалить из избранного' : 'В избранное'}
      className={'round like ' + (on ? 'liked' : '')}
      onClick={() => toggle(id)}
    >
      <I n="heart" fill={on} />
    </button>
  );
}
export const photo = (i: number) => '/peaks/' + i + '.webp';
export function picture(t: Tour) {
  const i: Record<string, number> = {
    Эльбрус: 2,
    Маттерхорн: 1,
    Каракорум: 5,
    Монблан: 4,
    Фукусима: 3,
    Казбек: 0,
  };
  return t.image_url &&
    (!t.image_url.startsWith('https://images.unsplash.com/') ||
      i[t.title] === undefined)
    ? t.image_url
    : photo(i[t.title] ?? 0);
}
export function fallback(e: React.SyntheticEvent<HTMLImageElement>) {
  const el = e.currentTarget;
  if (!el.dataset.fallback) {
    el.dataset.fallback = '1';
    el.src = photo(Math.max(0, Number(el.dataset.index) || 0) % 6);
  }
}
export function Loading() {
  return (
    <div aria-label="Загрузка" role="status" className="cards">
      {[0, 1, 2].map((n) => (
        <div key={n} className="skeleton" />
      ))}
    </div>
  );
}
