import BookingQueue from './BookingQueue';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import styles from './AdminDashboard.module.css';

import AdminCatalog from './AdminCatalog';

import AdminChatPanel from './AdminChatPanel';

import logoIcon from '../assets/logo.svg';
import homePageBg from '../assets/HomePage.svg';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'main' | 'catalog' | 'support' | 'orders'>('main');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_role');
    if (logout) logout();

    alert('Вы вышли из панели администратора');
    navigate('/');
  };

  return (
    <div className={styles.adminContainer}>

      <header className={styles.adminHeader}>
        <div className={styles.logoWrapper} style={{ cursor: 'pointer' }} onClick={() => setActiveTab('main')}>
          <img src={logoIcon} alt="EAR Logo" className={styles.logoImage} style={{ height: '32px', display: 'block' }} />
        </div>

        <nav className={styles.navigation}>
          <button
            className={`${styles.navBtn} ${activeTab === 'catalog' ? styles.activeNavBtn : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            Каталог
          </button>
          <button
            className={`${styles.navBtn} ${activeTab === 'support' ? styles.activeNavBtn : ''}`}
            onClick={() => setActiveTab('support')}
          >
            Поддержка
          </button>
        <button className={styles.navBtn} onClick={()=>setActiveTab('orders')}>Заявки</button></nav>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          Выход
        </button>
      </header>
      <main className={styles.contentArea}>

        {activeTab === 'orders' && <BookingQueue />}
        {activeTab === 'main' && (
          <div
            className={styles.mainBanner}
            style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.15), rgba(0, 0, 0, 0.3)), url(${homePageBg})` }}
          >
            <h1 className={styles.bannerTitle}>
              Вы находитесь в панели Администратора
            </h1>
          </div>
        )}

        {activeTab === 'catalog' && (
          <AdminCatalog />
        )}

        {activeTab === 'support' && (
          <AdminChatPanel />
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;