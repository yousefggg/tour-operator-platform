import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Header.module.css';
import logo from '../assets/logo.svg';
import { useAuth } from '../AuthContext';

const Header: React.FC = () => {
  const { isAuthenticated, setIsModalOpen, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleProtectedClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      setIsModalOpen(true);
      setIsMenuOpen(false);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.logoWrapper}>
          <img src={logo} alt="logo" className={styles.logo} />
        </div>
        <span className={styles.title}>Туры по горам</span>
      </div>

      <button
        className={`${styles.burger} ${isMenuOpen ? styles.burgerActive : ''}`}
        onClick={toggleMenu}
        aria-label="Menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`${styles.menuContainer} ${isMenuOpen ? styles.menuOpen : ''}`}>
        <nav className={styles.nav}>
          <Link to="/catalog" className={styles.link} onClick={closeMenu}>Каталог</Link>
          <Link
            to="/profile"
            className={styles.link}
            onClick={handleProtectedClick}
          >
            Профиль
          </Link>
          <Link to="/" className={styles.link} onClick={closeMenu}>О нас</Link>
        </nav>

        <div className={styles.actions}>
          <Link
            to="/help"
            className={styles.helpBtn}
            onClick={(e) => { handleProtectedClick(e); closeMenu(); }}
          >
            Помощь
          </Link>

          {isAuthenticated ? (
            <button
              className={`${styles.loginBtn} ${styles.loginBtnDark}`}
              onClick={() => { logout(); closeMenu(); }}
            >
              Выйти
            </button>
          ) : (
            <button
              className={styles.loginBtn}
              onClick={() => { setIsModalOpen(true); closeMenu(); }}
            >
              Войти
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;