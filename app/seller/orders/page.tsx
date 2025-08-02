'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../app/context/AuthContext';
import Link from 'next/link';
import moment from 'moment';

interface Order {
  id: string; 
  name: string;
  phone: string;
  email: string;
  address: string;
  additionalPhone: string;
  cart: any[];
  totalPrice: number;
  delivered: boolean;
  rejected: boolean; 
  createdAt: string; // Add createdAt to the interface
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated, role, logout } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState('light'); // 'light' or 'dark'

  useEffect(() => {
    // Load theme from localStorage on component mount
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    if (!isAuthenticated) {
      router.push('/login'); // Redirect to login if not authenticated
    } else if (role !== 'seller') {
      router.push('/'); // Redirect to home if not a seller
    }
  }, [isAuthenticated, role, router]);

  useEffect(() => {
    // Apply theme to document element and save to localStorage whenever theme changes
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const toggleTheme = (newTheme: string) => {
    setTheme(newTheme);
  };

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders');
        if (!res.ok) {
          throw new Error('Failed to fetch orders');
        }
        const data = await res.json();
        setOrders(data.filter((order: Order) => !order.delivered && !order.rejected));
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const handleMarkAsDelivered = async (orderId: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: orderId, delivered: true }),
      });

      if (res.ok) {
        setOrders(orders.filter(order => order.id !== orderId));
      } else {
        throw new Error('Failed to mark order as delivered');
      }
    } catch (error) {
      alert('Error marking order as delivered.');
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: orderId, rejected: true }),
      });

      if (res.ok) {
        setOrders(orders.filter(order => order.id !== orderId));
      } else {
        throw new Error('Failed to reject order');
      }
    } catch (error) {
      alert('Error rejecting order.');
    }
  };

  if (loading) {
    return <div>Loading orders...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!isAuthenticated || role !== 'seller') {
    return <p>Access Denied.</p>; // Or a loading spinner while redirecting
  }

  const activeOrders = orders.filter(order => !order.delivered && !order.rejected);

  return (
    <div className={`theme-${theme}`}>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <Link href="/seller" className="navbar-brand">Seller Dashboard</Link>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" href="/seller">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/seller/manage-product">Products</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" href="/seller/orders">Orders</Link>
              </li>
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Settings
                </a>
                <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
                  <li><button className="dropdown-item" onClick={() => toggleTheme('light')}>Light Mode</button></li>
                  <li><button className="dropdown-item" onClick={() => toggleTheme('dark')}>Dark Mode</button></li>
                </ul>
              </li>
              <li className="nav-item">
                <button className="nav-link btn btn-link" onClick={handleLogout} style={{ color: 'white', textDecoration: 'none' }}>Logout</button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="container mt-4">
        <h1 className="mb-4">All Orders</h1>
        <div className="row">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body">
                {activeOrders.length === 0 ? (
                  <p>No new orders found.</p>
                ) : (
                  activeOrders.map((order) => (
                    <div key={order.id} className="card mb-3">
                      <div className="card-header">Order #{order.id}</div>
                      <div className="card-body">
                        <h5 className="card-title">Customer Details</h5>
                        <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                        <p><strong>Name:</strong> {order.name}</p>
                        <p><strong>Phone:</strong> {order.phone}</p>
                        {order.email && <p><strong>Email:</strong> {order.email}</p>}
                        <p><strong>Address:</strong> {order.address}</p>
                        {order.additionalPhone && <p><strong>Additional Phone:</strong> {order.additionalPhone}</p>}
                        <hr />
                        <h5 className="card-title">Order Items</h5>
                        <ul className="list-group list-group-flush">
                          {order.cart.map((item) => (
                            <li key={item.id} className="list-group-item d-flex justify-content-between">
                              <span>{item.name}</span>
                              <span>₹{(item.price || 0).toFixed(2)}</span>
                            </li>
                          ))}
                        </ul>
                        <hr />
                        <div className="d-flex justify-content-between align-items-center">
                          <h5>Total: ₹{(order.totalPrice || 0).toFixed(2)}</h5>
                          <div>
                            <button onClick={() => handleMarkAsDelivered(order.id)} className="btn btn-success me-2">Mark as Delivered</button>
                            <button onClick={() => handleRejectOrder(order.id)} className="btn btn-danger">Reject Order</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}