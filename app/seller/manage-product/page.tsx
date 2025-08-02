'use client';

import React from 'react';
import ProductList from './ProductList';
import Link from 'next/link';

const ManageProductPage = () => {
  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <a className="navbar-brand" href="#">Seller Dashboard</a>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" href="/seller/dashboard">Home</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" aria-current="page" href="/seller/manage-product">Products</Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Orders</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Settings</a>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="container mt-4">
        <h1>Manage Products</h1>
        <ProductList />
      </main>
    </div>
  );
};

export default ManageProductPage;
