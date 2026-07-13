export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'Mavjud' | 'Tugagan';
  image: string;
}

export interface OrderItem {
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  date: string;
  status: 'Yetkazilgan' | 'Yo\'lda' | 'Qabul qilindi' | 'Kutilmoqda' | 'Rad etilgan';
  total: number;
  items: OrderItem[];
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
}

export interface CustomerProfile {
  name: string;
  type: string;
  avatar: string;
  email: string;
  phone: string;
}

export interface SMSMessage {
  id: string;
  phone: string;
  customerName: string;
  message: string;
  timestamp: string;
  orderId?: string;
  status: string;
}
