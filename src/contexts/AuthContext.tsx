import React, { createContext, useContext, useState, useEffect } from 'react';

type User = {
  email: string;
  name: string;
};

type AuthContextType = {
  user: User | null;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for mock session
    const storedUser = localStorage.getItem('airpilot_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    // Mock network request
    await new Promise(resolve => setTimeout(resolve, 800));
    const mockUser = { email, name: email.split('@')[0] };
    setUser(mockUser);
    localStorage.setItem('airpilot_user', JSON.stringify(mockUser));
    setLoading(false);
  };

  const signup = async (email: string, pass: string, name: string) => {
    setLoading(true);
    // Mock network request
    await new Promise(resolve => setTimeout(resolve, 800));
    const mockUser = { email, name };
    setUser(mockUser);
    localStorage.setItem('airpilot_user', JSON.stringify(mockUser));
    setLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('airpilot_user');
  };

  if (loading) {
     return <div className="h-screen w-screen bg-bg-main flex items-center justify-center text-text-main">Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
