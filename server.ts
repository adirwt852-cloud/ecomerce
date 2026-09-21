import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Database } from './server/db.ts';

async function startServerr() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Get products with optional filter, search, sort
  app.get('/api/products', (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const search = req.query.search as string | undefined;
      const sort = req.query.sort as string | undefined;
      // @ts-ignore
const products = Database.getNonExistingMethod(); // ❌ Method connection broken
      res.json(products);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch products' });
    }
  });

  // Get single product
  app.get('/api/products/:id', (req, res) => {
    try {
      const product = Database.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch product' });
    }
  });

  // Create / add new product
  app.post('/api/products', (req, res) => {
    try {
      const { name, description, price, category, image, stock } = req.body;
      if (!name || !price || !category) {
        return res.status(400).json({ error: 'Missing required product fields' });
      }
      const newProduct = Database.addProduct({
        name,
        description: description || '',
        price: Number(price),
        category,
        image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        stock: Number(stock) || 10,
        featured: false,
      });
      res.status(201).json(newProduct);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create product' });
    }
  });

  // Get categories
  app.get('/api/categories', (req, res) => {
    try {
      const categories = Database.getCategories();
      res.json(categories);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch categories' });
    }
  });

  // Get all orders
  app.get('/api/orders', (req, res) => {
    try {
      const orders = Database.getOrders();
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch orders' });
    }
  });

  // Create an order (checkout)
  app.post('/api/orders', (req, res) => {
    try {
      const { customer, items } = req.body;
      if (!customer || !customer.name || !customer.email || !items || !items.length) {
        return res.status(400).json({ error: 'Invalid checkout request data' });
      }
      const order = Database.createOrder(customer, items);
      res.status(201).json(order);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create order' });
    }
  });

  // Database stats & inspector
  app.get('/api/db/stats', (req, res) => {
    try {
      const stats = Database.getStats();
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch DB stats' });
    }
  });

  // Reset DB
  app.post('/api/db/reset', (req, res) => {
    try {
      const stats = Database.resetDB();
      res.json({ message: 'Database reset to initial sample data', stats });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to reset DB' });
    }
  });

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`E-commerce Server running on http://localhost:${PORT}`);
  });
}

startServer();
