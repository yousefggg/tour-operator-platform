import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { authService } from '../authService';
import { Layer, Notice, I } from '../ui';
export default function Modal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { login } = useAuth(),
    nav = useNavigate();
  const [register, toggle] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState('');
  if (!isOpen) return null;
  function close() {
    if (!busy) {
      onClose();
      toggle(false);
      fail('');
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email')).trim().toLowerCase(),
      password = String(form.get('password'));
    wait(true);
    fail('');
    try {
      if (register) {
        await authService.register({
          email,
          password,
          login: String(form.get('login')),
        });
        toggle(false);
      }
      const session = await authService.login({ email, password });
      localStorage.setItem('refresh', session.refresh);
      localStorage.setItem('user_role', session.role);
      login(session.token, { email, login: session.login });
      onClose();
      if (session.role === 'admin') nav('/admin/dashboard');
    } catch (e: any) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <Layer title="Аккаунт" close={close}>
      <form className="stack" onSubmit={submit}>
        <small>EVERRIDGE</small>
        <h2>{register ? 'Регистрация' : 'Вход в аккаунт'}</h2>
        {register && (
          <label>
            Имя
            <input
              name="login"
              autoComplete="nickname"
              maxLength={80}
              required
            />
          </label>
        )}
        <label>
          Электронная почта
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Пароль
          <input
            type="password"
            name="password"
            placeholder={register ? 'От 8 символов' : ''}
            minLength={register ? 8 : 1}
            autoComplete={register ? 'new-password' : 'current-password'}
            required
          />
        </label>
        {error && <Notice error={error} />}
        <button className="btn" disabled={busy}>
          {busy ? 'Подождите…' : register ? 'Создать аккаунт' : 'Войти'}{' '}
          <I n="arrow" />
        </button>
        <button
          type="button"
          className="link"
          disabled={busy}
          onClick={() => {
            fail('');
            toggle(!register);
          }}
        >
          {register ? 'Уже есть аккаунт? Войти' : 'Зарегистрироваться'}
        </button>
      </form>
    </Layer>
  );
}
