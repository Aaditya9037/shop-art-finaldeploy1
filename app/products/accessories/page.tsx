'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  subcategory: string;
}

export default function AccessoriesProductsPage() {
  const { isAuthenticated, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAccessoriesProducts = async () => {
      try {
        const response = await fetch('/api/products?category=accessories');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: Product[] = await response.json();
        setProducts(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAccessoriesProducts();
  }, []);

  if (loading) {
    return <div>Loading accessories products...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <Header />
      <div className="jumbotron jumbotron-fluid bg-light text-dark text-center py-5">
        <div className="container">
          <h1 className="display-4">Accessories</h1>
          <p className="lead">Complete your look with our stylish accessories.</p>
          <Link href="/products" className="btn btn-primary btn-lg">Shop All Products</Link>
        </div>
      </div>

      <main className="container mt-5">
        <h2 className="text-center mb-4">Accessories Products</h2>
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {products.map((product) => (
            <div key={product.id} className="col">
              <div className="card h-100" style={{ backgroundColor: '#F8F8F8', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)' }}>
                <img src={product.image} className="card-img-top" alt={product.name} style={{ height: '200px', objectFit: 'cover' }} />
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{product.name}</h5>
                  <h5 className="card-title" style={{ color: '#212529' }}>{product.name}</h5>
                  <p className="card-text flex-grow-1" style={{ color: '#495057' }}>{(product.description || '').substring(0, 100)}...</p>
                  <p className="card-text fw-bold">₹{(product.price || 0).toFixed(2)}</p>
                  <Link href={`/products/${product.id}`} className="btn btn-primary mt-auto text-white">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="footer bg-dark text-white text-center py-3 mt-5">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Shop Art. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}