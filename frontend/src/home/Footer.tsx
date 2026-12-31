import { Link } from 'react-router-dom';
import { Brand } from '../ui';
export default function Footer() {
  return (
    <footer>
      <div className="wrap row">
        <Brand />
        <Link to="/catalog">Каталог</Link>
        <Link to="/#map">Карта туров</Link>
        <Link to="/#faq">Помощь</Link>
        <small>© {new Date().getFullYear()} EverRidge</small>
      </div>
    </footer>
  );
}
