import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Brand, I, useLikes } from '../ui';
export default function Header() {
  const { isAuthenticated, user, setIsModalOpen, logout } = useAuth();
  const [open, menu] = useState(false),
    loc = useLocation(),
    { ids } = useLikes();
  const home = loc.pathname === '/';
  useEffect(() => {
    menu(false);
    if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [loc.pathname, loc.hash]);
  return (
    <header
      className={
        'top ' + (home ? 'transparent ' : '') + (open ? 'expanded' : '')
      }
    >
      <div className="wrap row">
        <Brand />
        <nav>
          <NavLink to="/catalog">Каталог</NavLink>
          <Link to="/#map">Карта туров</Link>
          <Link to="/#about">О нас</Link>
          {isAuthenticated ? (
            <Link to="/help">Поддержка</Link>
          ) : (
            <Link to="/#faq">Вопросы</Link>
          )}
          {user && localStorage.user_role === 'admin' && (
            <Link to="/admin/dashboard">Управление</Link>
          )}
          {isAuthenticated && (
            <button
              onClick={() => {
                logout();
                menu(false);
              }}
            >
              Выйти
            </button>
          )}
        </nav>
        <div className="row tools">
          <Link className="saved" aria-label="Избранное" to="/catalog?saved=1">
            <I n="heart" s={23} />
            {ids.length > 0 && <b>{ids.length}</b>}
          </Link>
          {isAuthenticated ? (
            <Link className="login" to="/profile">
              <I n="person" s={17} />
              Профиль
            </Link>
          ) : (
            <button
              className="login"
              onClick={() => {
                menu(false);
                setIsModalOpen(true);
              }}
            >
              <I n="person" s={17} />
              Войти
            </button>
          )}
          <button
            aria-expanded={open}
            aria-label="Меню"
            className="burger"
            onClick={() => menu(!open)}
          >
            <I n={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}
