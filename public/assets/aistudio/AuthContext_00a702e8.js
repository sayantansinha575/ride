import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [captain, setCaptain] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('vegam_user');
    const savedRole = localStorage.getItem('vegam_role');
    const savedToken = localStorage.getItem('vegam_token');
    if (savedToken && savedUser && savedRole === 'user') {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const loginUser = (token, userData) => {
    localStorage.setItem('vegam_token', token);
    localStorage.setItem('vegam_user', JSON.stringify(userData));
    localStorage.setItem('vegam_role', 'user');
    setUser(userData);
  };

  const loginCaptain = (token, capData) => {
    localStorage.setItem('vegam_token', token);
    localStorage.setItem('vegam_captain', JSON.stringify(capData));
    localStorage.setItem('vegam_role', 'captain');
    setCaptain(capData);
  };

  const logout = () => {
    localStorage.removeItem('vegam_token');
    localStorage.removeItem('vegam_user');
    localStorage.removeItem('vegam_captain');
    localStorage.removeItem('vegam_role');
    setUser(null);
    setCaptain(null);
  };

  return (
    <AuthContext.Provider value={{ user, captain, loading, loginUser, loginCaptain, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);