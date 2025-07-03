export interface CartItem {
    product: Product;
    quantity: number;
  }
  export interface Product {
    id: string;
    name: string;
    price: number;
    description: string;
    category: string;
    image: string;
    stock: number;
    rating: number;
    reviews: number;
  }
  
  export interface User {
    id: string;
    email: string;
    name: string;
    address?: Address;
  }
  
  export interface Address {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  }
  
  export interface Order {
    id: string;
    userId: string;
    items: CartItem[];
    total: number;
    status: 'pending' | 'processing' | 'shipped' | 'delivered';
    createdAt: Date;
    shippingAddress: Address;
  }