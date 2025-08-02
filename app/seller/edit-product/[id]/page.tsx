'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext'; // Corrected path

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  subcategory: string;
  image: string | null; // Changed to allow null
}

const EditProductPage = ({ params }: { params: { id: string } }) => {
  const router = useRouter();
  const { id } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('clothing');
  const [subcategory, setSubcategory] = useState('');
  const [image, setImage] = useState<string | null>(null); // Stores base64 or existing URL
  const [imageFile, setImageFile] = useState<File | null>(null); // Stores the actual file object
  const [imagePreview, setImagePreview] = useState<string | null>(null); // For displaying preview

  const { isAuthenticated, userId } = useAuth();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!isAuthenticated || !userId) {
        setLoading(false);
        router.push('/login');
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        router.push('/login');
        return;
      }

      try {
        const response = await fetch(`/api/products?id=${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            alert('Unauthorized to view/edit this product.');
            router.push('/login');
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: Product = await response.json();
        setProduct(data);
        setName(data.name);
        setDescription(data.description);
        setPrice(data.price.toString());
        setCategory(data.category);
        setSubcategory(data.subcategory || '');
        setImage(data.image); // Set existing image URL
        setImagePreview(data.image); // Set preview to existing image
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id, isAuthenticated, userId, router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string); // For displaying preview
        setImage(reader.result as string); // Store base64 for sending to API
      };
      reader.readAsDataURL(file);
    } else {
      setImageFile(null);
      setImagePreview(null);
      setImage(null); // Clear image data if no file selected
    }
  };

  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImage(''); // Set to empty string to signal deletion on backend
    (document.getElementById('imageUpload') as HTMLInputElement).value = ''; // Clear file input
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
      alert('You must be logged in to update a product.');
      router.push('/login');
      return;
    }

    const updatedProduct = {
      id: parseInt(id),
      name,
      description,
      price: parseFloat(price),
      category,
      subcategory,
      image: image === null ? '' : image, // Ensure image is a string (empty if null)
    };

    try {
      const response = await fetch(`/api/products?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updatedProduct),
      });

      if (response.ok) {
        alert('Product updated successfully!');
        router.push('/seller/manage-product');
      } else if (response.status === 401 || response.status === 403) {
        alert('Unauthorized to update this product.');
        router.push('/login');
      } else {
        alert('Failed to update product.');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      alert('An error occurred while updating the product.');
    }
  };

  if (loading) {
    return <div>Loading product details...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!product) {
    return <div>Product not found.</div>;
  }

  return (
    <div className="container mt-5">
      <h1>Edit Product</h1>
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
          {imagePreview && (
            <div className="mt-2">
              <img src={imagePreview} alt="Product Preview" style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }} />
              <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={handleClearImage}>Clear Image</button>
            </div>
          )}
        </div>
        <button type="submit" className="btn btn-primary">Update Product</button>
      </form>
    </div>
  );
};

export default EditProductPage;