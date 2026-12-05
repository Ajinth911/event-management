import { createContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { authApi } from '../services/api';

const AuthContext = createContext({
  admin: null,
  token: null,
  loading: true,
  isAuthenticated: false,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('eventvibe_admin_token'));
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('eventvibe_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('eventvibe_admin_token')));

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authApi.getMe();
        if (active && data?.admin) {
          setAdmin(data.admin);
          localStorage.setItem('eventvibe_admin_user', JSON.stringify(data.admin));
        }
      } catch {
        if (active) {
          localStorage.removeItem('eventvibe_admin_token');
          localStorage.removeItem('eventvibe_admin_user');
          setToken(null);
          setAdmin(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login({ email, password });
    localStorage.setItem('eventvibe_admin_token', data.token);
    localStorage.setItem('eventvibe_admin_user', JSON.stringify(data.admin));
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('eventvibe_admin_token');
    localStorage.removeItem('eventvibe_admin_user');
    setToken(null);
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        loading,
        isAuthenticated: Boolean(token && admin),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AuthContext;

