'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  subcategory: string;
}

export default function ClothingProductsPage() {
  const { isAuthenticated, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClothingProducts = async () => {
      try {
        const response = await fetch('/api/products?category=clothing');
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

    fetchClothingProducts();
  }, []);

  if (loading) {
    return <div>Loading clothing products...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark" style={{ background: 'linear-gradient(to right, #362824, #5C4033, #362824)', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', borderRadius: '15px' }}>
        <div className="container-fluid">
          <Link href="/" className="navbar-brand">Shop art</Link>
          <div className="collapse navbar-collapse">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item"><Link href="/products/trending" className="nav-link">Trending</Link></li>
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Clothing
                </a>
                <ul className="dropdown-menu">
                  <li><Link href="/products/clothing/mens" className="dropdown-item">Mens</Link></li>
                  <li><Link href="/products/clothing/womens" className="dropdown-item">Womens</Link></li>
                  <li><Link href="/products/clothing/children" className="dropdown-item">Children</Link></li>
                </ul>
              </li>
              <li className="nav-item"><Link href="/products/electronics" className="nav-link">Electronics</Link></li>
              <li className="nav-item"><Link href="/products/shoes" className="nav-link">Shoes</Link></li>
              <li className="nav-item"><Link href="/products/gadgets" className="nav-link">Gadgets</Link></li>
              <li className="nav-item"><Link href="/products/kitchen" className="nav-link">Kitchen</Link></li>
              <li className="nav-item"><Link href="/products/accessories" className="nav-link">Accessories</Link></li>
              <li className="nav-item"><Link href="/products/others" className="nav-link">Others</Link></li>
            </ul>
            {isAuthenticated ? (
              <>
                <Link href="/cart" className="btn btn-primary ms-2">Cart</Link>
                <button onClick={logout} className="btn btn-secondary ms-2">Logout</button>
              </>
            ) : (
              <Link href="/login" className="btn btn-primary ms-2">Login</Link>
            )}
          </div>
        </div>
      </nav>
      <div className="jumbotron jumbotron-fluid bg-light text-dark text-center py-5">
        <div className="container">
          <h1 className="display-4">Clothing</h1>
          <p className="lead">Explore our latest collection of clothing.</p>
          <Link href="/products" className="btn btn-primary btn-lg">Shop All Products</Link>
        </div>
      </div>

      <main className="container mt-5">
        <h2 className="text-center mb-4">Clothing Products</h2>
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {products.map((product) => (
            <div key={product.id} className="col">
              <div className="card h-100" style={{ backgroundColor: '#F8F8F8', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)' }}>
                <img src={product.image} className="card-img-top" alt={product.name} style={{ height: '200px', objectFit: 'cover' }} />
                <div className="card-body d-flex flex-column">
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