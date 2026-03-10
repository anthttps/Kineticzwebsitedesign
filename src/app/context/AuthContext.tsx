import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('kineticz_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const signUp = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Check if user already exists
      const existingUsers = JSON.parse(localStorage.getItem('kineticz_users') || '[]');
      const userExists = existingUsers.find((u: any) => u.email === email);

      if (userExists) {
        return { success: false, error: 'User with this email already exists' };
      }

      // Validate inputs
      if (!name || !email || !password) {
        return { success: false, error: 'All fields are required' };
      }

      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }

      // Create new user
      const newUser = { name, email, password };
      existingUsers.push(newUser);
      localStorage.setItem('kineticz_users', JSON.stringify(existingUsers));

      // Set current user
      const userData = { name, email };
      setUser(userData);
      localStorage.setItem('kineticz_user', JSON.stringify(userData));

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to sign up' };
    }
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const existingUsers = JSON.parse(localStorage.getItem('kineticz_users') || '[]');
      const foundUser = existingUsers.find((u: any) => u.email === email && u.password === password);

      if (!foundUser) {
        return { success: false, error: 'Invalid email or password' };
      }

      const userData = { name: foundUser.name, email: foundUser.email };
      setUser(userData);
      localStorage.setItem('kineticz_user', JSON.stringify(userData));

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to sign in' };
    }
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem('kineticz_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        signUp,
        signIn,
        signOut,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
