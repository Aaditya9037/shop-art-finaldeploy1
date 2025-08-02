'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

interface Product {
  id: number;
  name: string;
  price: number;
}

interface AuthContextType {
  isAuthenticated: boolean;
  userId: string | null;
  role: string | null;
  cart: Product[];
  login: (token: string) => void;
  logout: () => void;
  addToCart: (product: Product) => boolean;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  loading: boolean; // Add loading state
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [cart, setCart] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true); // Initialize loading as true

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decodedToken: { userId: string; role: string } = jwtDecode(token);
        setUserId(decodedToken.userId);
        setRole(decodedToken.role);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Failed to decode token:", error);
        logout();
      } finally {
        setLoading(false); // Set loading to false after token check
      }
    } else {
      setLoading(false); // Set loading to false if no token is found
    }

    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const login = (token: string) => {
    localStorage.setItem('token', token);
    try {
      const decodedToken: { userId: string; role: string } = jwtDecode(token);
      setUserId(decodedToken.userId);
      setRole(decodedToken.role);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Failed to decode token on login:", error);
      logout();
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUserId(null);
    setRole(null);
    setCart([]); // Clear cart on logout
    localStorage.removeItem('cart');
  };

  const addToCart = (product: Product): boolean => {
    try {
      const updatedCart = [...cart, product];
      setCart(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      return true;
    } catch (error) {
      console.error('Failed to add to cart:', error);
      return false;
    }
  };

  const removeFromCart = (productId: number) => {
    const updatedCart = cart.filter((item) => item.id !== productId);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userId, role, cart, login, logout, addToCart, removeFromCart, clearCart, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
