import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { authService } from '../authService';
import { tourService } from '../tourService';
import { Booking, Notice, money, status, dateText, I, useLoad } from '../ui';

export default function Profile() {
  const { user, login, logout } = useAuth();
  const [tab, set] = useState(0),
    [message, notify] = useState('');
  const { data, error, retry } = useLoad<Booking[]>(() =>
    tourService.getUserBookings(),
  );
  if (!user) return null;
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget,
      fields = new FormData(el),
      token = localStorage.token;
    notify('');
    try {
      if (fields.has('login')) {
        const next = {
          login: String(fields.get('login')).trim(),
          email: String(fields.get('email')).trim().toLowerCase(),
        };
        await authService.updateProfile(next);
        login(localStorage.token, next);
      } else {
        if (fields.get('new') !== fields.get('repeat'))
          throw Error('Пароли не совпадают');
        await authService.changePassword(token, {
          old_password: String(fields.get('old')),
          new_password: String(fields.get('new')),
        });
        el.reset();
      }
      notify('Изменения сохранены');
    } catch (err: any) {
      notify(err.message);
    }
  }
  return (
    <div className="wrap page">
      <div className="row heading">
        <h1>{user.login}</h1>
        <button className="outline" onClick={logout}>
          Выйти
        </button>
      </div>
      <div className="tabs">
        {['Мои поездки', 'История', 'Настройки'].map((n, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => set(i)}>
            {n}
          </button>
        ))}
        <Link to="/catalog?saved=1">Избранное</Link>
      </div>
      {tab === 2 ? (
        <>
          <p role="status">{message}</p>
          <div className="split">
            <form onSubmit={save} className="box stack">
              <h3>Личные данные</h3>
              <label>
                Имя
                <input
                  name="login"
                  maxLength={80}
                  defaultValue={user.login}
                  required
                />
              </label>
              <label>
                Почта
                <input
                  type="email"
                  name="email"
                  defaultValue={user.email}
                  required
                />
              </label>
              <button className="btn">Сохранить</button>
            </form>
            <form onSubmit={save} className="box stack">
              <h3>Пароль</h3>
              {['old', 'new', 'repeat'].map((n, i) => (
                <label key={n}>
                  {['Текущий пароль', 'Новый пароль', 'Повторите пароль'][i]}
                  <input name={n} type="password" minLength={8} required />
                </label>
              ))}
              <button className="btn">Сменить пароль</button>
            </form>
          </div>
        </>
      ) : error ? (
        <Notice error={error} retry={retry} />
      ) : !data ? (
        <p>Загружаем поездки…</p>
      ) : (
        <Orders data={data} archive={tab === 1} />
      )}
    </div>
  );
}
function Orders({ data, archive }: { data: Booking[]; archive: boolean }) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const days = (o: Booking) =>
    Math.round(
      (new Date(o.booking_date + 'T00:00:00').getTime() - now.getTime()) /
        86400000,
    );
  const rows = data.filter(
    (o) =>
      (days(o) < 0 || ['rejected', 'cancelled'].includes(o.status)) === archive,
  );
  if (!rows.length)
    return (
      <div className="empty">
        <I n="peak" s={48} />
        <h3>
          {archive ? 'История пока пуста' : 'Запланируйте первую поездку'}
        </h3>
        <Link to="/catalog" className="btn">
          Выбрать тур
        </Link>
      </div>
    );
  return (
    <div className="stack">
      {rows.map((o) => (
        <Link
          className="box row order"
          to={'/profile/bookings/' + o.id}
          key={o.id}
        >
          <div>
            <h3>{o.tour_title}</h3>
            <p>
              {dateText(o.booking_date)} · {o.people_count} чел.
            </p>
          </div>
          <div>
            <span className={'tag ' + o.status}>{status[o.status]}</span>
            {!archive && o.status === 'approved' && (
              <p>До поездки · {days(o)} дн.</p>
            )}
          </div>
          <strong>{money(o.total_price)}</strong>
          <I n="arrow" />
        </Link>
      ))}
    </div>
  );
}
