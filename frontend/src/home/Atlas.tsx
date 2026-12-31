import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tour } from '../catalog/TourCard';
import { I, money, picture, fallback } from '../ui';
const coords: Record<string, number[]> = {
  Эльбрус: [42, 43],
  Маттерхорн: [7, 46],
  Монблан: [6, 46],
  Аннапурна: [84, 29],
  Килиманджаро: [37, -3],
  Эйгер: [8, 47],
  Каракорум: [76, 36],
  Белуха: [86, 50],
  Денали: [-151, 63],
  Аконкагуа: [-70, -32],
  Тейде: [-17, 28],
  Фицрой: [-73, -49],
  Фукусима: [140, 37],
  Арарат: [44, 40],
  Казбек: [44, 43],
  Доломиты: [12, 46],
  Рейнир: [-122, 47],
  'Пик Ленина': [73, 39],
  Татры: [20, 49],
  'Тянь-Шань': [80, 42],
  Киркьюфетль: [-23, 65],
  Юнгфрау: [8, 47],
  Олимп: [22, 40],
  Уаскаран: [-78, -9],
};
export default function Atlas({ tours }: { tours: Tour[] }) {
  const list = tours.filter((t) => coords[t.title]),
    [id, set] = useState('');
  const t = list.find((t) => t.id === id) || list[0];
  return (
    <section id="map" className="atlas">
      <div className="wrap">
        <h2>Карта туров</h2>
        {t ? (
          <div className="atlasGrid">
            <div className="world">
              <svg viewBox="0 0 360 160" aria-hidden="true">
                <g fill="#486784">
                  <path d="M12 16L35 11 54 18 70 10 101 8 121 18 110 30 126 36 105 42 98 50 99 57 90 51 84 54 79 60 91 61 98 70 90 69 75 60 63 48 55 31 44 24 31 25 14 31 20 24Z" />
                  <path d="M97 70L112 67 124 72 133 81 146 86 140 99 131 107 123 119 111 135 106 124 109 105 100 95 95 84ZM116 4L157 4 161 13 135 28 123 22Z" />
                  <path d="M170 44L180 36 188 38 181 29 196 17 208 20 201 29 213 25 219 16 237 12 249 14 271 8 290 12 308 9 352 15 359 23 341 25 335 34 323 39 314 35 308 51 287 61 283 74 275 63 270 57 258 72 250 58 236 52 230 62 218 63 211 47 195 44 178 47Z" />
                  <path d="M163 62L171 47 192 44 214 50 223 66 232 69 221 82 219 96 205 114 196 114 190 96 187 82 171 81 162 74ZM292 100L309 93 316 97 324 91 335 108 328 119 317 118 309 112 293 115ZM344 119l10-6-4 12-9 4ZM278 77l21 8 17-2 12 6-25 2-17-5ZM315 48l8-10 1 5-7 7ZM167 24l-7-2 4-4 5 1ZM173 32l4-6 2 7-5 2Z" />
                </g>
              </svg>
              {list.map((r) => {
                const [lon, lat] = coords[r.title];
                return (
                  <button
                    key={r.id}
                    title={r.title}
                    aria-label={r.title}
                    aria-pressed={t.id === r.id}
                    style={{
                      left: (lon + 180) / 3.6 + '%',
                      top: (80 - lat) / 1.6 + '%',
                    }}
                    onClick={() => set(r.id)}
                  />
                );
              })}
            </div>
            <div className="mapcard">
              <img loading="lazy" src={picture(t)} onError={fallback} alt="" />
              <select
                aria-label="Выбрать вершину"
                value={t.id}
                onChange={(e) => set(e.target.value)}
              >
                {list.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
              <p>
                {t.country} · {money(t.price)}
              </p>
              <Link className="link" to={'/catalog/' + t.id}>
                Открыть тур <I n="arrow" />
              </Link>
            </div>
          </div>
        ) : (
          <Link to="/catalog">Перейти в каталог</Link>
        )}
      </div>
    </section>
  );
}
