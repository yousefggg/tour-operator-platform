import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tour } from './TourCard';
import { Layer, I, Notice, dateText, money, payment } from '../ui';
import { tourService } from '../tourService';
export default function BookingModal({
  tour,
  close,
}: {
  tour: Tour;
  close: () => void;
}) {
  const [step, go] = useState(1),
    [busy, wait] = useState(false),
    [error, fail] = useState(''),
    [id, done] = useState('');
  const [data, set] = useState({
    tour_id: tour.id,
    phone: '',
    slots: 1,
    date: '',
    comment: '',
    health_info: '',
    payment_method: 'card',
  });
  const key = useRef(crypto.randomUUID());
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (step === 2 && data.phone.replace(/\D/g, '').length < 7) {
      fail('Проверьте номер телефона');
      return;
    }
    fail('');
    if (step < 3) {
      go(step + 1);
      return;
    }
    wait(true);
    fail('');
    try {
      const b = await tourService.createBooking(data, key.current);
      done(b.id);
    } catch (e: any) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <Layer
      title="Бронирование"
      close={() => {
        if (!busy) close();
      }}
    >
      {id ? (
        <>
          <h2>Заявка отправлена</h2>
          <p>Статус можно проверить в профиле.</p>
          <Link className="btn" to={'/profile/bookings/' + id}>
            Моя заявка <I n="arrow" />
          </Link>
        </>
      ) : (
        <form className="stack" onSubmit={submit}>
          <small>БРОНИРОВАНИЕ · {step} / 3</small>
          <h2>{tour.title}</h2>
          {step === 1 ? (
            <>
              <label>
                Дата поездки
                <input
                  required
                  type="date"
                  min={today.toISOString().slice(0, 10)}
                  value={data.date}
                  onChange={(e) => set({ ...data, date: e.target.value })}
                />
              </label>
              <label>
                Участники
                <input
                  type="number"
                  min={1}
                  required
                  max={tour.capacity || 1000}
                  value={data.slots || ''}
                  onChange={(e) => set({ ...data, slots: +e.target.value })}
                />
              </label>
            </>
          ) : step === 2 ? (
            <>
              <label>
                Телефон
                <input
                  type="tel"
                  required
                  minLength={7}
                  maxLength={40}
                  value={data.phone}
                  onChange={(e) => set({ ...data, phone: e.target.value })}
                />
              </label>
              <label>
                Пожелания
                <textarea
                  maxLength={500}
                  value={data.comment}
                  onChange={(e) => set({ ...data, comment: e.target.value })}
                />
              </label>
              <details>
                <summary>
                  Дополнительно для гида <I n="plus" />
                </summary>
                <label>
                  Ограничения по нагрузке (необязательно)
                  <textarea
                    maxLength={500}
                    value={data.health_info}
                    onChange={(e) =>
                      set({ ...data, health_info: e.target.value })
                    }
                  />
                </label>
              </details>
              <label>
                Способ оплаты
                <select
                  value={data.payment_method}
                  onChange={(e) =>
                    set({ ...data, payment_method: e.target.value })
                  }
                >
                  {Object.entries(payment).map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <>
              <h3>Проверьте заявку</h3>
              <p>
                {dateText(data.date)} · {data.slots} чел.
                <br />
                {data.phone}
                <br />
                {payment[data.payment_method]}
              </p>
              <small>Сейчас деньги не списываются.</small>
            </>
          )}
          <div className="row total">
            <span>Итого</span>
            <strong>{money(tour.price * data.slots)}</strong>
          </div>
          {error && <Notice error={error} />}
          <div className="row">
            {step > 1 && (
              <button
                type="button"
                className="round"
                disabled={busy}
                aria-label="Назад"
                onClick={() => {
                  key.current = crypto.randomUUID();
                  fail('');
                  go(step - 1);
                }}
              >
                <I n="back" />
              </button>
            )}
            <button className="btn" disabled={busy}>
              {busy
                ? 'Отправляем…'
                : step === 3
                  ? 'Отправить заявку'
                  : 'Продолжить'}
              <I n="arrow" />
            </button>
          </div>
        </form>
      )}
    </Layer>
  );
}
