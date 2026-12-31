import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import styles from './Modal.module.css';
import { authService } from '../authService';
import { useAuth } from '../AuthContext';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const Modal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const [view, setView] = useState<'register' | 'login' | 'admin'>('register');
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const { login: ctxLogin } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setView('register');
      setEmail('');
      setLogin('');
      setPassword('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (view === 'register') {
        await authService.register({ email, login, password });
        alert('Регистрация прошла успешно!');
        localStorage.setItem('user_login', login);
        setView('login');
        setPassword('');
      }
      else if (view === 'login') {
        const data = await authService.login({ email, password });

        localStorage.setItem('refresh', data.refresh);
        ctxLogin(data.token, { email, login: data.login });

        const decoded = data;
        if (decoded && decoded.role) {
          localStorage.setItem('user_role', decoded.role);
        }

        alert('Вы успешно вошли в аккаунт!');
        onClose();
      }
      else if (view === 'admin') {
        const data = await authService.login({ email, password });
        const decoded = data;

        if (!decoded || decoded.role !== 'admin') {
          throw new Error('У вас нет прав администратора для входа в эту панель!');
        }

        localStorage.setItem('refresh', data.refresh);
        ctxLogin(data.token, { email, login: data.login });

        localStorage.setItem('user_role', 'admin');

        alert('Авторизация администратора успешна!');
        onClose();
        navigate('/admin/dashboard');
      }
    } catch (error: any) {
      alert(error.message || 'Произошла ошибка при отправке запроса');
    }
  };

  const handleExitClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (view === 'admin') {
      setView('login');
    } else {
      onClose();
    }
  };

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        {/* КРЕСТИК ЗАКРЫТИЯ (SVG) */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.modalCloseIcon || styles.exitIcon}
          onClick={handleExitClick}
          style={{ position: 'absolute', top: '15px', right: '15px', cursor: 'pointer', zIndex: 10, color: '#333' }}
        >
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>

        {view !== 'admin' && (
          <div className={styles.header}>
            <button
              type="button"
              className={`${styles.tab} ${view === 'register' ? styles.activeTab : styles.inactiveTab}`}
              onClick={() => setView('register')}
            >
              Регистрация
            </button>
            <button
              type="button"
              className={`${styles.tab} ${view === 'login' ? styles.activeTab : styles.inactiveTab}`}
              onClick={() => setView('login')}
            >
              Вход
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className={view === 'admin' ? styles.bodyAdmin : styles.body}>

          {view === 'login' && (
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.adminIcon}
              onClick={() => setView('admin')}
              style={{ cursor: 'pointer', display: 'block', margin: '0 auto 15px auto', color: '#666' }}
            >
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          )}

          <div className={styles.inputs}>
            {view === 'admin' ? (
              <>
                <h3 className={styles.adminTitle || ''} style={{textAlign: 'center', marginBottom: '15px', color: '#333'}}>
                  Вход в панель администратора
                </h3>
                <input
                  type="email"
                  placeholder="Электронная почта администратора"
                  className={styles.input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Пароль"
                  className={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </>
            ) : (
              <>
                <input
                  type="email"
                  placeholder="Введите адрес электронной почты"
                  className={styles.input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {view === 'register' && (
                  <input
                    type="text"
                    placeholder="Придумайте Логин"
                    className={styles.input}
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    required
                  />
                )}
                <input
                  type="password"
                  placeholder={view === 'register' ? "Придумайте Пароль" : "Введите пароль"}
                  className={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </>
            )}
          </div>

          <button type="submit" className={styles.submitBtn}>
            <span className={styles.btnText}>
              {view === 'register' && 'Завершить Регистрацию'}
              {view === 'login' && 'Вход в Аккаунт'}
              {view === 'admin' && 'Войти как Администратор'}
            </span>
          </button>
        </form>

      </div>
    </div>,
    document.body
  );
};

export default Modal;