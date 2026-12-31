import React, { createContext, useContext, useState, useEffect } from 'react';

interface UserData {
  login: string;
  email: string;

}

interface AuthContextType {
  isAuthenticated: boolean;
  isModalOpen: boolean;
  user: UserData | null;
  setIsModalOpen: (open: boolean) => void; //Модалка открыть закрыть везде
  login: (token: string, userData: UserData) => void;
  logout: () => void;//Надо стирать всё в ноль
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!localStorage.getItem('token'));
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const savedEmail = localStorage.getItem('user_email') || '';
      const savedLogin = localStorage.getItem('user_login') || '';
      setUser({ email: savedEmail, login: savedLogin });
    }
  }, []);

  const login = (token: string, userData: UserData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user_email', userData.email);
    localStorage.setItem('user_login', userData.login);

    setUser(userData);
    setIsAuthenticated(true);
  };

  
 const logout = () => {
    const refresh = localStorage.getItem('refresh');
    if (refresh) void fetch('/api/v1/auth/logout', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refresh})}).catch(()=>{});
    localStorage.removeItem('refresh');
    localStorage.removeItem('user_role');
    localStorage.removeItem('token');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_login');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isModalOpen, user, setIsModalOpen, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};