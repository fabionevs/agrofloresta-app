import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';
import { Preferences } from '@capacitor/preferences';

interface AuthContextType {
  isAuthenticated: boolean;
  user: any;
  login: (user: any) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const { value } = await Preferences.get({ key: 'user' });
      if (value && value !== 'undefined') {
        const parsedUser = JSON.parse(value);
        setUser(parsedUser);
        setIsAuthenticated(true);
      }
    };
    loadUser();
  }, []);

  const login = async (userData: any) => {
    await Preferences.set({
      key: 'user',
      value: JSON.stringify(userData),
    });
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await Preferences.remove({ key: 'user' });
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthProvider, useAuth };