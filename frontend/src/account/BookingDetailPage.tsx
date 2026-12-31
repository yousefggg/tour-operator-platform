import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { apiFetch } from '../client';
import { tourService } from '../tourService';
import {
  Booking,
  Notice,
  money,
  status,
  dateText,
  I,
  payment,
  useLoad,
} from '../ui';
function Ticket({ id }: { id: string }) {
  const QR = require('qrcode-terminal/vendor/QRCode');
  const qr = new QR(-1, 0);
  qr.addData(id);
  qr.make();
  const cells = qr.modules as boolean[][];
  return (
    <div className="box ticket">
      <h3>Электронный билет</h3>
      <svg
        role="img"
        aria-label="QR-код бронирования"
        viewBox={[-4, -4, cells.length + 8, cells.length + 8].join(' ')}
        shapeRendering="crispEdges"
      >
        {cells.map((row, y) =>
          row.map((v, x) =>
            v ? <rect key={x} x={x} y={y} width="1" height="1" /> : null,
          ),
        )}
      </svg>
      <strong>{id.slice(0, 8).toUpperCase()}</strong>
      <button className="outline" onClick={() => window.print()}>
        Распечатать
      </button>
    </div>
  );
}
export default function BookingDetailPage() {
  const { id } = useParams(),
    {
      data: b,
      error,
      retry,
    } = useLoad<Booking>(() => tourService.getBookingById(id!), id);
  const [msg, fail] = useState('');
  async function cancel() {
    if (!window.confirm('Отменить бронирование?')) return;
    try {
      const r = await apiFetch('/api/v1/bookings/' + id + '/cancel', {
        method: 'POST',
      });
      if (!r.ok) throw Error();
      retry();
    } catch {
      fail('Не удалось отменить заявку. Обновите страницу.');
    }
  }
  return (
    <div className="wrap page">
      <Link className="link" to="/profile">
        <I n="back" />
        Мои поездки
      </Link>
      {error ? (
        <Notice error={error} retry={retry} />
      ) : (
        b && (
          <>
            <h1>{b.tour_title}</h1>
            <div className="split">
              <div className="box stack">
                <span className={'tag ' + b.status}>{status[b.status]}</span>
                {[
                  ['Дата', dateText(b.booking_date)],
                  ['Участники', b.people_count],
                  ['Телефон', b.phone_number],
                  ['Способ оплаты', payment[b.payment_method]],
                  ['Пожелания', b.notes],
                  ['Для гида', b.medical_info],
                  ['Итого', money(b.total_price)],
                ].map(([n, v]) =>
                  v ? (
                    <div key={n} className="row total">
                      <span>{n}</span>
                      <strong>{v}</strong>
                    </div>
                  ) : null,
                )}
                {['approved', 'pending'].includes(b.status) && (
                  <button className="link" onClick={cancel}>
                    Отменить бронь
                  </button>
                )}
                {msg && <Notice error={msg} />}
              </div>
              {b.status === 'approved' && <Ticket id={b.id} />}
            </div>
          </>
        )
      )}
    </div>
  );
}
