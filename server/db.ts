import fs from 'fs';
import path from 'path';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderCustomer {
  name: string;
  email: string;
  address: string;
  city: string;
  zip: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  customer: OrderCustomer;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
}

export interface DatabaseSchema {
  products: Product[];
  orders: Order[];
  metadata: {
    version: string;
    lastUpdated: string;
  };
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Acoustic Wireless Headphones',
    description: 'Active noise cancellation with 40h battery life, studio dynamic drivers, and memory foam ear cushions.',
    price: 129.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 142,
    stock: 24,
    featured: true,
  },
  {
    id: 'prod-2',
    name: 'Minimalist Titanium Watch',
    description: 'Ultra-thin case, sapphire crystal glass, Japanese quartz movement, and genuine waterproof leather strap.',
    price: 185.0,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 88,
    stock: 15,
    featured: true,
  },
  {
    id: 'prod-3',
    name: 'Ergonomic Mechanical Keyboard',
    description: 'Compact 75% layout, hot-swappable tactile switches, RGB per-key backlighting, and CNC aluminum frame.',
    price: 99.5,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    reviewsCount: 204,
    stock: 30,
    featured: false,
  },
  {
    id: 'prod-4',
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Artisan handcrafted ceramic dripper with double-walled carafe, heat-resistant wood collar, and reusable steel filter.',
    price: 48.0,
    category: 'Home & Kitchen',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    rating: 4.6,
    reviewsCount: 65,
    stock: 40,
    featured: false,
  },
  {
    id: 'prod-5',
    name: 'Full-Grain Leather Daypack',
    description: 'Water-resistant vintage leather backpack with padded 16-inch laptop compartment and anti-theft back pocket.',
    price: 145.0,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 119,
    stock: 12,
    featured: true,
  },
  {
    id: 'prod-6',
    name: 'Organic Heavyweight Crewneck',
    description: '450 GSM French Terry combed cotton sweater. Pre-shrunk, breathable, ribbed collar, tailored modern silhouette.',
    price: 64.0,
    category: 'Apparel',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
    rating: 4.5,
    reviewsCount: 78,
    stock: 55,
    featured: false,
  },
  {
    id: 'prod-7',
    name: 'Smart Ambient Desk Lamp',
    description: 'Color temperature tunable from 2700K to 6500K with gentle eye-care asymmetric beam and touch dimming.',
    price: 74.99,
    category: 'Home & Kitchen',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    reviewsCount: 93,
    stock: 18,
    featured: false,
  },
  {
    id: 'prod-8',
    name: 'Stainless Steel Insulated Bottle',
    description: 'Triple-wall vacuum insulation keeps cold drinks iced for 24h and hot coffee piping for 12h. BPA-free powder coat.',
    price: 32.0,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 310,
    stock: 60,
    featured: false,
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-8491',
    items: [
      {
        product: INITIAL_PRODUCTS[0],
        quantity: 1,
      },
      {
        product: INITIAL_PRODUCTS[7],
        quantity: 2,
      }
    ],
    customer: {
      name: 'Sarah Jenkins',
      email: 'sarah.j@example.com',
      address: '742 Evergreen Terrace',
      city: 'Springfield',
      zip: '97477'
    },
    subtotal: 193.99,
    tax: 15.52,
    shipping: 0.0,
    total: 209.51,
    status: 'delivered',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  }
];

export class Database {
  private static ensureDirExists() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
  }

  public static readDB(): DatabaseSchema {
    this.ensureDirExists();
    if (!fs.existsSync(DB_FILE)) {
      const initial: DatabaseSchema = {
        products: INITIAL_PRODUCTS,
        orders: INITIAL_ORDERS,
        metadata: {
          version: '1.0.0',
          lastUpdated: new Date().toISOString(),
        }
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }

    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      console.error('Failed to parse db.json, restoring defaults', err);
      const fallback: DatabaseSchema = {
        products: INITIAL_PRODUCTS,
        orders: INITIAL_ORDERS,
        metadata: {
          version: '1.0.0',
          lastUpdated: new Date().toISOString(),
        }
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
  }

  public static writeDB(data: DatabaseSchema): void {
    this.ensureDirExists();
    data.metadata.lastUpdated = new Date().toISOString();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  }

  public static getProducts(category?: string, search?: string, sort?: string): Product[] {
    const db = this.readDB();
    let result = [...db.products];

    if (category && category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }

  public static getProductById(id: string): Product | undefined {
    const db = this.readDB();
    return db.products.find(p => p.id === id);
  }

  public static addProduct(productData: Omit<Product, 'id' | 'rating' | 'reviewsCount'>): Product {
    const db = this.readDB();
    const newProduct: Product = {
      ...productData,
      id: 'prod-' + Date.now(),
      rating: 5.0,
      reviewsCount: 1,
    };
    db.products.unshift(newProduct);
    this.writeDB(db);
    return newProduct;
  }

  public static getCategories(): string[] {
    const db = this.readDB();
    const categories = new Set(db.products.map(p => p.category));
    return ['All', ...Array.from(categories)];
  }

  public static getOrders(): Order[] {
    const db = this.readDB();
    return [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public static createOrder(customer: OrderCustomer, items: CartItem[]): Order {
    const db = this.readDB();
    const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const shipping = subtotal > 50 ? 0 : 5.99;
    const total = Math.round((subtotal + tax + shipping) * 100) / 100;

    // Reduce stock in DB
    for (const item of items) {
      const product = db.products.find(p => p.id === item.product.id);
      if (product) {
        product.stock = Math.max(0, product.stock - item.quantity);
      }
    }

    const newOrder: Order = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      customer,
      items,
      subtotal,
      tax,
      shipping,
      total,
      status: 'processing',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    this.writeDB(db);
    return newOrder;
  }

  public static getStats() {
    const db = this.readDB();
    const totalRevenue = db.orders.reduce((sum, order) => sum + order.total, 0);
    return {
      totalProducts: db.products.length,
      totalOrders: db.orders.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      lastUpdated: db.metadata.lastUpdated,
      storageType: 'Local JSON Database (File-backed /data/db.json)',
    };
  }

  public static resetDB() {
    const initial: DatabaseSchema = {
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      metadata: {
        version: '1.0.0',
        lastUpdated: new Date().toISOString(),
      }
    };
    this.writeDB(initial);
    return this.getStats();
  }
}
