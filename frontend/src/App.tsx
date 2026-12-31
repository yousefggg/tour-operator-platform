import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './home/Header';
import Footer from './home/Footer';
import Home from './home/Home';
import CatalogPage from './catalog/CatalogPage';
import TourDetailPage from './catalog/TourDetailPage';
import Profile from './account/Profile';
import Help from './account/Help';
import Modal from './account/Modal';
import ProtectedRoute from './ProtectedRoute';
import AdminProtectedRoute from './AdminProtectedRoute';
import { AuthProvider, useAuth } from './AuthContext';
import BookingDetailPage from './account/BookingDetailPage';

import AdminDashboard from './admin/AdminDashboard';

import './index.css';

const NavigationWrapper: React.FC = () => {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) return null;

  return <Header />;
};

function AppContent() {
  const { isModalOpen, setIsModalOpen } = useAuth();

  return (
    <Router>
      <NavigationWrapper />

      <Routes>
        <Route path="/" element={<main><Home /></main>} />
        <Route path="/catalog" element={<main><CatalogPage /></main>} />
        <Route path="/catalog/:id" element={<main><TourDetailPage /></main>} />

        <Route path="/profile" element={<main><ProtectedRoute element={<Profile />} /></main>} />
        <Route path="/profile/bookings/:id" element={<main><ProtectedRoute element={<BookingDetailPage />} /></main>} />
        <Route path="/help" element={<main><ProtectedRoute element={<Help />} /></main>} />

        <Route
          path="/admin/dashboard"
          element={<AdminProtectedRoute element={<AdminDashboard />} />}
        />
      </Routes>
      <Footer />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;