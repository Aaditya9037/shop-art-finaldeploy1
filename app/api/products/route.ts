import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
console.log('Cloudinary Config - Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('Cloudinary Config - API Key:', process.env.CLOUDINARY_API_KEY);
console.log('Cloudinary Config - API Secret:', process.env.CLOUDINARY_API_SECRET ? 'Loaded' : 'Not Loaded');
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper function to get user ID from token
function getUserIdFromRequest(request: Request): number | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  try {
    const decodedToken: any = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    return decodedToken.userId;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const sellerIdParam = searchParams.get('sellerId');
  const category = searchParams.get('category');
  const subcategory = searchParams.get('subcategory');

  try {
    let sql = 'SELECT * FROM products';
    const params = [];
    const conditions = [];

    if (id) {
      conditions.push('id = $1');
      params.push(id);
    }
    if (sellerIdParam) {
      conditions.push('seller_id = $' + (params.length + 1));
      params.push(sellerIdParam);
    }
    if (category) {
      conditions.push('category = $' + (params.length + 1));
      params.push(category);
    }
    if (subcategory) {
      conditions.push('subcategory = $' + (params.length + 1));
      params.push(subcategory);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await query(sql, params);

    // Explicitly convert price to number before sending response
    const products = result.rows.map((product: any) => ({
      ...product,
      price: parseFloat(product.price),
    }));

    if (id) {
      if (products.length > 0) {
        return NextResponse.json(products[0]);
      } else {
        return NextResponse.json({ message: 'Product not found' }, { status: 404 });
      }
    } else {
      return NextResponse.json(products);
    }
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const sellerId = getUserIdFromRequest(request);
  if (!sellerId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { name, price, image, description, category, subcategory } = await request.json();
    let imageUrl = '';

    if (image) {
      try {
        console.log('Attempting to upload image to Cloudinary.');
        // Upload image to Cloudinary
        const uploadResponse = await cloudinary.uploader.upload(image, {
          folder: 'ecommerce_products',
        });
        imageUrl = uploadResponse.secure_url;
        console.log('Cloudinary upload successful. URL:', imageUrl);
      } catch (cloudinaryUploadError) {
        console.error('Error uploading image to Cloudinary:', cloudinaryUploadError);
        return NextResponse.json({ message: 'Image upload failed' }, { status: 500 });
      }
    }

    const result = await query(
      'INSERT INTO products (name, price, image, description, category, subcategory, seller_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, price, imageUrl, description, category, subcategory, sellerId]
    );
    return NextResponse.json({ message: 'Product added successfully!', product: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const sellerId = getUserIdFromRequest(request);
  if (!sellerId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ message: 'Product ID is required' }, { status: 400 });
  }

  try {
    // Verify ownership before deleting
    const productResult = await query('SELECT seller_id, image FROM products WHERE id = $1', [id]);
    if (productResult.rows.length === 0 || productResult.rows[0].seller_id !== sellerId) {
      return NextResponse.json({ message: 'Unauthorized or Product not found' }, { status: 403 });
    }

    // Delete image from Cloudinary if it exists
    const existingImageUrl = productResult.rows[0].image;
    if (existingImageUrl) {
      try {
        // Extract public ID from Cloudinary URL
        const parts = existingImageUrl.split('/');
        const uploadIndex = parts.indexOf('upload');
        if (uploadIndex !== -1 && parts.length > uploadIndex + 1) {
          let publicIdWithExtension = parts.slice(uploadIndex + 1).join('/');
          if (publicIdWithExtension.startsWith('v') && publicIdWithExtension.includes('/')) {
            publicIdWithExtension = publicIdWithExtension.substring(publicIdWithExtension.indexOf('/') + 1);
          }
          const publicId = publicIdWithExtension.split('.')[0];

          if (publicId) {
            console.log('Attempting to delete Cloudinary image with publicId:', publicId);
            const destroyResult = await cloudinary.uploader.destroy(publicId);
            console.log('Cloudinary destroy result:', destroyResult);
            if (destroyResult.result !== 'ok') {
              console.error('Cloudinary deletion failed for publicId:', publicId, 'Result:', destroyResult);
            }
          } else {
            console.warn('Could not extract publicId from URL for deletion:', existingImageUrl);
          }
        } else {
          console.warn('Invalid Cloudinary URL format for deletion:', existingImageUrl);
        }
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
      }
    }

    const result = await query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
    if (result.rowCount > 0) {
      return NextResponse.json({ message: 'Product deleted successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('DELETE Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const sellerId = getUserIdFromRequest(request);
  if (!sellerId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const { name, price, image, description, category, subcategory } = await request.json();

  if (!id) {
    return NextResponse.json({ message: 'Product ID is required' }, { status: 400 });
  }

  try {
    // Verify ownership before updating
    const productResult = await query('SELECT seller_id, image FROM products WHERE id = $1', [id]);
    if (productResult.rows.length === 0 || productResult.rows[0].seller_id !== sellerId) {
      return NextResponse.json({ message: 'Unauthorized or Product not found' }, { status: 403 });
    }

    let imageUrl = productResult.rows[0].image; // Keep existing image if not updated

    if (image && image !== imageUrl) { // Only upload if a new image is provided
      // Delete old image from Cloudinary if it exists
      if (imageUrl) {
        try {
          const parts = imageUrl.split('/');
          const uploadIndex = parts.indexOf('upload');
          if (uploadIndex !== -1 && parts.length > uploadIndex + 1) {
            let publicIdWithExtension = parts.slice(uploadIndex + 1).join('/');
            if (publicIdWithExtension.startsWith('v') && publicIdWithExtension.includes('/')) {
              publicIdWithExtension = publicIdWithExtension.substring(publicIdWithExtension.indexOf('/') + 1);
            }
            const publicId = publicIdWithExtension.split('.')[0];

            if (publicId) {
              console.log('Attempting to delete old Cloudinary image with publicId:', publicId);
              const destroyResult = await cloudinary.uploader.destroy(publicId);
              console.log('Cloudinary destroy result for old image:', destroyResult);
              if (destroyResult.result !== 'ok') {
                console.error('Cloudinary deletion failed for publicId:', publicId, 'Result:', destroyResult);
              }
            }
          } else {
            console.warn('Invalid Cloudinary URL format for deletion:', imageUrl);
          }
        } catch (cloudinaryError) {
          console.error('Error deleting old image from Cloudinary:', cloudinaryError);
        }
      }
      // Upload new image to Cloudinary
      const uploadResponse = await cloudinary.uploader.upload(image, {
        folder: 'ecommerce_products',
      });
      imageUrl = uploadResponse.secure_url;
    } else if (image === '') { // If image is explicitly set to empty, remove it
      if (imageUrl) {
        try {
          const parts = imageUrl.split('/');
          const uploadIndex = parts.indexOf('upload');
          if (uploadIndex !== -1 && parts.length > uploadIndex + 1) {
            let publicIdWithExtension = parts.slice(uploadIndex + 1).join('/');
            if (publicIdWithExtension.startsWith('v') && publicIdWithExtension.includes('/')) {
              publicIdWithExtension = publicIdWithExtension.substring(publicIdWithExtension.indexOf('/') + 1);
            }
            const publicId = publicIdWithExtension.split('.')[0];

            if (publicId) {
              console.log('Attempting to delete Cloudinary image (empty image case) with publicId:', publicId);
              const destroyResult = await cloudinary.uploader.destroy(publicId);
              console.log('Cloudinary destroy result for empty image case:', destroyResult);
              if (destroyResult.result !== 'ok') {
                console.error('Cloudinary deletion failed for publicId:', publicId, 'Result:', destroyResult);
              }
            }
          } else {
            console.warn('Invalid Cloudinary URL format for deletion:', imageUrl);
          }
        } catch (cloudinaryError) {
          console.error('Error deleting image from Cloudinary (empty image case):', cloudinaryError);
        }
      }
      imageUrl = '';
    }

    const result = await query(
      'UPDATE products SET name = $1, price = $2, image = $3, description = $4, category = $5, subcategory = $6 WHERE id = $7 RETURNING *',
      [name, price, imageUrl, description, category, subcategory, id]
    );

    if (result.rows.length > 0) {
      return NextResponse.json({ message: 'Product updated successfully!', product: result.rows[0] }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('PUT Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}