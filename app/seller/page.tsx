'use client';

import { useEffect, useState } from 'react';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../app/context/AuthContext';
import Link from 'next/link';

export default function SellerPage() {
  const { isAuthenticated, userId, role, logout } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState('light'); // 'light' or 'dark'
  const [currentDateTime, setCurrentDateTime] = useState('');

  useEffect(() => {
    const updateDateTime = () => {
      setCurrentDateTime(moment().format('MMMM Do YYYY, h:mm:ss a'));
    };

    updateDateTime(); // Set initial time immediately
    const timerId = setInterval(updateDateTime, 1000); // Update every second

    return () => clearInterval(timerId); // Cleanup on component unmount
  }, []);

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

  const [totalSales, setTotalSales] = useState<number>(0);
  const [ordersToday, setOrdersToday] = useState<number>(0);
  const [loadingSales, setLoadingSales] = useState<boolean>(true);
  const [salesError, setSalesError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSalesData = async () => {
      setLoadingSales(true);
      setSalesError(null);
      try {
        const response = await fetch('/api/orders');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const orders = await response.json();
        const deliveredOrders = orders.filter((order: any) => order.delivered && !order.rejected);

        let calculatedTotalSales = 0;
        let calculatedOrdersToday = 0;
        const today = moment().startOf('day');

        deliveredOrders.forEach((order: any) => {
          calculatedTotalSales += order.cart.reduce((sum: number, item: any) => sum + item.price, 0);
          const orderDate = moment(order.createdAt);
          if (orderDate.isSame(today, 'day')) {
            calculatedOrdersToday++;
          }
        });

        setTotalSales(calculatedTotalSales);
        setOrdersToday(calculatedOrdersToday);
      } catch (e: any) {
        setSalesError(e.message);
      } finally {
        setLoadingSales(false);
      }
    };

    fetchSalesData();
  }, []);

  const [activeProducts, setActiveProducts] = useState<number>(0);
  const [pendingProducts, setPendingProducts] = useState<number>(0);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProductData = async () => {
      setLoadingProducts(true);
      setProductsError(null);
      try {
        const response = await fetch('/api/products');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const products = await response.json();

        const sellerProducts = products.filter((product: any) => product.seller_id === userId);
        
        // Assuming all products with a seller_id are active.
        // If there's a concept of 'pending approval', it needs a specific field in the product data.
        setActiveProducts(sellerProducts.length);
        setPendingProducts(0); // Placeholder, as no 'pending' status is defined in products.json

      } catch (e: any) {
        setProductsError(e.message);
      } finally {
        setLoadingProducts(false);
      }
    };

    if (userId) { // Only fetch if userId is available
      fetchProductData();
    }
  }, [userId]);

  const [newOrders, setNewOrders] = useState<number>(0);
  const [shippedToday, setShippedToday] = useState<number>(0);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrderData = async () => {
      setLoadingOrders(true);
      setOrdersError(null);
      try {
        const response = await fetch('/api/orders');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const orders = await response.json();

        const sellerOrders = orders.filter((order: any) => 
          order.cart.some((item: any) => item.seller_id === userId)
        );

        let calculatedNewOrders = 0;
        let calculatedShippedToday = 0;
        const today = moment().startOf('day');

        sellerOrders.forEach((order: any) => {
          // Assuming 'new orders' are those not yet delivered and not rejected
          if (!order.delivered && !order.rejected) {
            calculatedNewOrders++;
          }
          // Assuming 'shipped today' means delivered today
          if (order.delivered && moment(order.createdAt).isSame(today, 'day')) {
            calculatedShippedToday++;
          }
        });

        setNewOrders(calculatedNewOrders);
        setShippedToday(calculatedShippedToday);

      } catch (e: any) {
        setOrdersError(e.message);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (userId) { // Only fetch if userId is available
      fetchOrderData();
    }
  }, [userId]);

  if (!isAuthenticated || role !== 'seller') {
    return <p>Access Denied.</p>; // Or a loading spinner while redirecting
  }

  return (
    <div className={`theme-${theme}`}>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <a className="navbar-brand" href="#">Seller Dashboard</a>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link active" aria-current="page" href="#">Home</a>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/seller/manage-product">Products</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/seller/orders">Orders</Link>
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
        <h1 className="mb-4">Welcome, {userId}!</h1>
        <p className="text-muted">{currentDateTime}</p>

        <div className="row">
          <div className="col-md-4 mb-4">
            <Link href="/seller/sales-overview" className="card shadow-sm h-100 text-decoration-none text-dark">
              <div className="card-body">
                <h5 className="card-title">Sales Overview</h5>
                {loadingSales ? (
                  <p>Loading sales data...</p>
                ) : salesError ? (
                  <p className="text-danger">Error: {salesError}</p>
                ) : (
                  <>
                    <p className="card-text">Total Sales: ₹{totalSales.toFixed(2)}</p>
                    <p className="card-text">Orders Today: {ordersToday}</p>
                  </>
                )}
                <span className="btn btn-primary">View Sales Report</span>
              </div>
            </Link>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Product Listings</h5>
                {loadingProducts ? (
                  <p>Loading product data...</p>
                ) : productsError ? (
                  <p className="text-danger">Error: {productsError}</p>
                ) : (
                  <>
                    <p className="card-text">Active Products: {activeProducts}</p>
                    <p className="card-text">Pending Approval: {pendingProducts}</p>
                  </>
                )}
                <Link href="/seller/manage-product" className="btn btn-success">Manage Products</Link>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Orders</h5>
                {loadingOrders ? (
                  <p>Loading order data...</p>
                ) : ordersError ? (
                  <p className="text-danger">Error: {ordersError}</p>
                ) : (
                  <>
                    <p className="card-text">New Orders: {newOrders}</p>
                    <p className="card-text">Delivered Today: {shippedToday}</p>
                  </>
                )}
                <Link href="/seller/orders" className="btn btn-info">View All Orders</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="row mt-4">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Quick Actions</h5>
                <div className="d-grid gap-2 d-md-flex justify-content-md-start">
                  <Link href="/seller/manage-product/add-product" className="btn btn-outline-primary me-md-2">Add New Product</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
