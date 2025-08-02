'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { isAuthenticated, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-dark" style={{ background: 'linear-gradient(to right, #362824, #5C4033, #362824)', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', borderRadius: '15px' }}>
        <div className="container-fluid">
          <Link href="/" className="navbar-brand">Shop art</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item d-flex align-items-center">
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search..."
                    aria-label="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                  <button className="btn btn-outline-light" type="button" onClick={handleSearch}>
                    Search
                  </button>
                </div>
              </li>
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
    </header>
  );
}
