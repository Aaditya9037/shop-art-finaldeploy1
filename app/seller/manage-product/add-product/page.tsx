'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../app/context/AuthContext'; // Adjust path as needed

export default function AddProductPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('clothing');
  const [subcategories, setSubcategories] = useState<string[]>([]); // Changed to array
  const [image, setImage] = useState<string | null>(null);
  const router = useRouter();
  const { isAuthenticated, userId, role, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (role !== 'seller') {
      router.push('/');
    }
  }, [isAuthenticated, role, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImage(null);
    }
  };

  const handleSubcategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    if (checked) {
      setSubcategories((prev) => [...prev, value]);
    } else {
      setSubcategories((prev) => prev.filter((sub) => sub !== value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
      alert('You must be logged in to add a product.');
      router.push('/login');
      return;
    }

    const newProduct = {
      name,
      description,
      price: parseFloat(price),
      category,
      subcategory: category === 'clothing' ? subcategories.join(', ') : subcategories[0] || '', // Join for clothing, single for others
      image,
    };

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newProduct),
      });

      if (response.ok) {
        alert('Product added successfully!');
        setName('');
        setDescription('');
        setPrice('');
        setCategory('clothing');
        setSubcategories([]); // Reset subcategories
        setImage(null);
        (document.getElementById('imageUpload') as HTMLInputElement).value = '';
      } else if (response.status === 401) {
        alert('Unauthorized. Please log in again.');
        router.push('/login');
      } else {
        alert('Failed to add product.');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('An error occurred while adding the product.');
    }
  };

  if (!isAuthenticated || role !== 'seller') {
    return <p>Access Denied.</p>;
  }

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <a className="navbar-brand" href="#">Seller Dashboard</a>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" href="/seller">Home</Link>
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
              <li className="nav-item">
                <button className="nav-link btn btn-link" onClick={handleLogout} style={{ color: 'white', textDecoration: 'none' }}>Logout</button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="container mt-4">
        <h1 className="mb-4">Add New Product</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="name" className="form-label">Product Name</label>
            <input type="text" className="form-control" id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="description" className="form-label">Product Description</label>
            <textarea className="form-control" id="description" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
          </div>
          <div className="mb-3">
            <label htmlFor="price" className="form-label">Price (in Rupees)</label>
            <input type="number" className="form-control" id="price" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="category" className="form-label">Category</label>
            <select className="form-select" id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="clothing">Clothing</option>
              <option value="electronics">Electronics</option>
              <option value="shoes">Shoes</option>
              <option value="kitchen">Kitchen</option>
              <option value="gadgets">Gadgets</option>
              <option value="accessories">Accessories</option>
            </select>
          </div>
          {category === 'clothing' ? (
            <div className="mb-3">
              <label className="form-label">Subcategories</label>
              <div>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="checkbox" id="mens" value="mens" checked={subcategories.includes('mens')} onChange={handleSubcategoryChange} />
                  <label className="form-check-label" htmlFor="mens">Mens</label>
                </div>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="checkbox" id="womens" value="womens" checked={subcategories.includes('womens')} onChange={handleSubcategoryChange} />
                  <label className="form-check-label" htmlFor="womens">Womens</label>
                </div>
                <div className="form-check form-check-inline">
                  <input className="form-check-input" type="checkbox" id="children" value="children" checked={subcategories.includes('children')} onChange={handleSubcategoryChange} />
                  <label className="form-check-label" htmlFor="children">Children</label>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-3">
              <label htmlFor="subcategory" className="form-label">Subcategory</label>
              <input type="text" className="form-control" id="subcategory" value={subcategories[0] || ''} onChange={(e) => setSubcategories([e.target.value])} />
            </div>
          )}
          <div className="mb-3">
            <label htmlFor="imageUpload" className="form-label">Product Image</label>
            <input type="file" className="form-control" id="imageUpload" accept="image/*" onChange={handleImageChange} />
            {image && <img src={image} alt="Product Preview" style={{ marginTop: '10px', maxWidth: '200px' }} />}
          </div>
          <button type="submit" className="btn btn-primary">Add Product</button>
        </form>
      </main>
    </div>
  );
}