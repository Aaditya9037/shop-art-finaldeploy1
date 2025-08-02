
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SellerDashboard() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('clothing');
  const [subcategory, setSubcategory] = useState('');
  const [image, setImage] = useState<string | null>(null); // Changed to store base64 string or null
  const router = useRouter();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string); // Store base64 string
      };
      reader.readAsDataURL(file);
    } else {
      setImage(null);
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
      subcategory,
      image, // This will be the base64 string or null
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
        // Clear form fields
        setName('');
        setDescription('');
        setPrice('');
        setCategory('clothing');
        setSubcategory('');
        setImage(null); // Clear image preview
        (document.getElementById('imageUpload') as HTMLInputElement).value = ''; // Clear file input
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

  return (
    <div className="container mt-5">
      <h1>Seller Dashboard</h1>
      <Link href="/seller/manage-product" className="btn btn-info mb-3">Manage Products</Link>
      <h2>Add New Product</h2>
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
        <div className="mb-3">
          <label htmlFor="subcategory" className="form-label">Subcategory</label>
          <input type="text" className="form-control" id="subcategory" value={subcategory} onChange={(e) => setSubcategory(e.target.value)} />
        </div>
        <div className="mb-3">
          <label htmlFor="imageUpload" className="form-label">Product Image</label>
          <input type="file" className="form-control" id="imageUpload" accept="image/*" onChange={handleImageChange} />
          {image && <img src={image} alt="Product Preview" style={{ marginTop: '10px', maxWidth: '200px' }} />}
        </div>
        <button type="submit" className="btn btn-primary">Add Product</button>
      </form>
    </div>
  );
}
