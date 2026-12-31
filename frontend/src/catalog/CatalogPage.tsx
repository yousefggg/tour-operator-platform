import { useSearchParams } from 'react-router-dom';
import { I, Loading, Notice, useLikes, useTours } from '../ui';
import TourCard from './TourCard';
export default function CatalogPage() {
  const { data, error, retry } = useTours(),
    { ids } = useLikes();
  const [params, update] = useSearchParams();
  const get = (k: string) => params.get(k) || '';
  function set(k: string, v: string) {
    const next = new URLSearchParams(params);
    if (k !== 'page') next.delete('page');
    v ? next.set(k, v) : next.delete(k);
    update(next, { replace: k !== 'page' });
    if (k === 'page') window.scrollTo(0, 0);
  }
  const saved = get('saved'),
    list = get('view') === 'list',
    q = get('q').trim().toLowerCase();
  const results = (data || []).filter(
    (t) =>
      (!saved || ids.includes(t.id)) &&
      [t.title, t.country, t.location].join(' ').toLowerCase().includes(q) &&
      (!get('season') || get('season') === t.season) &&
      (!get('country') || get('country') === t.country) &&
      (!get('price') || t.price <= Number(get('price'))),
  );
  if (get('sort'))
    results.sort(
      (a, b) => (a.price - b.price) * (get('sort') === 'asc' ? 1 : -1),
    );
  const pages = Math.ceil(results.length / 12),
    page = Math.max(1, Math.min(pages, Math.floor(+get('page')) || 1));
  return (
    <div className="wrap page">
      <div className="row heading">
        <h1>{saved ? 'Избранное' : 'Каталог туров'}</h1>
        <button
          className="outline"
          aria-pressed={!!saved}
          onClick={() => set('saved', saved ? '' : '1')}
        >
          <I n="heart" fill={!!saved} />
          {saved ? 'Все туры' : 'Избранное · ' + ids.length}
        </button>
      </div>
      <div className="filters">
        <label>
          <I n="search" />
          <input
            type="search"
            placeholder="Гора, страна или регион"
            aria-label="Поиск"
            value={get('q')}
            onChange={(e) => set('q', e.target.value)}
          />
        </label>
        {(['country', 'season'] as const).map((k) => (
          <select
            key={k}
            aria-label={k === 'country' ? 'Страна' : 'Сезон'}
            value={get(k)}
            onChange={(e) => set(k, e.target.value)}
          >
            <option value="">
              {k === 'country' ? 'Все страны' : 'Все сезоны'}
            </option>
            {Array.from(new Set(data?.map((t) => t[k])))
              .sort()
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        ))}
        <select
          aria-label="Бюджет"
          value={get('price')}
          onChange={(e) => set('price', e.target.value)}
        >
          <option value="">Любая цена</option>
          {[80, 100, 150, 200, 250].map((n) => (
            <option key={n} value={n * 1000}>
              До {n} 000 ₽
            </option>
          ))}
        </select>
        <button
          className="link"
          onClick={() => update(saved ? { saved: '1' } : {})}
        >
          Сбросить
        </button>
      </div>
      <div className="row sort">
        <span>Найдено туров · {results.length}</span>
        <select
          aria-label="Сортировка"
          value={get('sort')}
          onChange={(e) => set('sort', e.target.value)}
        >
          <option value="">По умолчанию</option>
          <option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option>
        </select>
        {['grid', 'list'].map((v) => (
          <button
            aria-pressed={v === (list ? 'list' : 'grid')}
            aria-label={v === 'grid' ? 'Сетка' : 'Список'}
            onClick={() => set('view', v)}
            key={v}
          >
            <I n={v} />
          </button>
        ))}
      </div>
      {error ? (
        <Notice error={error} retry={retry} />
      ) : !data ? (
        <Loading />
      ) : !results.length ? (
        <div className="empty">
          <h3>
            {saved && !ids.length
              ? 'Здесь будут ваши любимые маршруты'
              : 'Нет подходящих туров'}
          </h3>
          <button className="btn" onClick={() => update({})}>
            Показать все туры
          </button>
        </div>
      ) : (
        <div className={'cards ' + (list ? 'list' : '')}>
          {results.slice((page - 1) * 12, page * 12).map((t) => (
            <TourCard key={t.id} tour={t} />
          ))}
        </div>
      )}
      {pages > 1 && (
        <div className="pager">
          {Array.from({ length: pages }, (_, i) => (
            <button
              className="round"
              key={i}
              aria-pressed={page === i + 1}
              onClick={() => set('page', String(i + 1))}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
