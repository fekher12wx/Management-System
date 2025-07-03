import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Sample product data - replace with your actual data source
    const products = [
      { id: 1, name: 'Product 1', price: 29.99, image: '/product1.jpg' },
      { id: 2, name: 'Product 2', price: 39.99, image: '/product2.jpg' },
      { id: 3, name: 'Product 3', price: 49.99, image: '/product3.jpg' },
    ];

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
} 