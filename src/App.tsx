import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Filter,
  SlidersHorizontal,
  ArrowUpDown,
  ShoppingBag,
  Database as DbIcon,
  CheckCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
  PlusCircle,
} from 'lucide-react';
import { Product, CartItem, Order, DatabaseStats } from './types.ts';
import { Header } from './components/Header.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutModal } from './components/CheckoutModal.tsx';
import { OrdersModal } from './components/OrdersModal.tsx';
import { DatabaseModal } from './components/DatabaseModal.tsx';
import { AddProductModal } from './components/AddProductModal.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('default');
  const [loading, setLoading] = useState<boolean>(true);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('simpleshop_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Orders and DB stats
  const [orders, setOrders] = useState<Order[]>([]);
  const [dbStats, setDbStats] = useState<DatabaseStats | null>(null);

  // Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isDbInspectorOpen, setIsDbInspectorOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('simpleshop_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Fetch initial data from Express backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') {
        params.append('category', selectedCategory);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }
      if (sortBy !== 'default') {
        params.append('sort', sortBy);
      }

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to load products from backend API', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    }
  };

  const fetchDbStats = async () => {
    try {
      // ❌ Galat API endpoint jisse 404 / connection fail hoga
      const res = await fetch('/api/db/broken_stats_endpoint');
      
      if (!res.ok) {
        throw new Error(`DB Stats API Connection Failed! HTTP Status: ${res.status}`);
      }
      const data = await res.json();
      setDbStats(data);
    } catch (err) {
      console.error('Connection Error:', err);
      // Optional: alert ya state me error set karne ke liye
      alert('DB Stats connection toot gaya: ' + err);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchOrders();
    fetchDbStats();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchQuery, sortBy]);

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderCompleted = (newOrder: Order) => {
    // Clear cart
    setCart([]);
    // Update local orders list & reload db stats and products (for reduced stock)
    setOrders((prev) => [newOrder, ...prev]);
    fetchDbStats();
    fetchProducts();
    showToast(`Order #${newOrder.id} placed & recorded in Database!`);
  };

  const handleResetDb = async () => {
    const res = await fetch('/api/db/reset', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setDbStats(data.stats);
      fetchProducts();
      fetchOrders();
      setCart([]);
    }
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 border border-zinc-700 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenDbInspector={() => setIsDbInspectorOpen(true)}
        onOpenAddProduct={() => setIsAddProductOpen(true)}
        ordersCount={orders.length}
      />

      {/* Hero Storefront Banner */}
      <section className="bg-white border-b border-zinc-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                <DbIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>Live Database Backend Active</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                Modern Everyday Essentials
              </h1>
              <p className="text-sm text-zinc-500 max-w-xl">
                A streamlined e-commerce application powered by an Express REST API and a live JSON database. Order creation, stock adjustments, and product additions persist instantly.
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex items-center gap-4 bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200 text-xs shrink-0">
              <div className="text-center px-2">
                <p className="text-zinc-400 font-medium text-[11px]">Catalog</p>
                <p className="text-base font-bold text-zinc-900">{products.length} Items</p>
              </div>
              <div className="w-px h-8 bg-zinc-200" />
              <div className="text-center px-2">
                <p className="text-zinc-400 font-medium text-[11px]">DB Orders</p>
                <p className="text-base font-bold text-zinc-900">{orders.length}</p>
              </div>
              <div className="w-px h-8 bg-zinc-200" />
              <div className="text-center px-2">
                <p className="text-zinc-400 font-medium text-[11px]">Shipping</p>
                <p className="text-base font-bold text-emerald-600">Free &gt;$50</p>
              </div>
            </div>
          </div>

          {/* Features highlight */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-zinc-100 text-xs text-zinc-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Fast Express Dispatch</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Real DB Atomic Writes</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Simple 30-Day Returns</span>
            </div>
            <div className="flex items-center gap-2">
              <DbIcon className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Live REST API Architecture</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog View */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Filter and Sort Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Sort Selector & Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-xs text-zinc-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-xs font-medium focus:outline-none cursor-pointer"
              >
                <option value="default">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <button
              onClick={() => setIsAddProductOpen(true)}
              className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-900 text-white rounded-xl text-xs font-semibold"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white border border-zinc-200 rounded-2xl p-4 animate-pulse space-y-3">
                <div className="aspect-square bg-zinc-200 rounded-xl w-full" />
                <div className="h-4 bg-zinc-200 rounded w-3/4" />
                <div className="h-3 bg-zinc-200 rounded w-1/2" />
                <div className="h-8 bg-zinc-200 rounded-xl w-full" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white border border-zinc-200 rounded-2xl p-8">
            <div className="w-14 h-14 bg-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 mx-auto mb-3">
              <Filter className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-zinc-800">No matching products found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              We couldn't find any products matching "{searchQuery}" in category "{selectedCategory}".
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-xl hover:bg-zinc-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const inCart = cart.find((i) => i.product.id === product.id);
              const qty = inCart ? inCart.quantity : 0;
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantityInCart={qty}
                  onAddToCart={handleAddToCart}
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200 py-6 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} SimpleShop Ecommerce. Express API + JSON File Database.</p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDbInspectorOpen(true)}
              className="hover:text-zinc-800 underline flex items-center gap-1"
            >
              <DbIcon className="w-3.5 h-3.5" />
              <span>Inspect Database ({dbStats?.totalProducts ?? products.length} items, {orders.length} orders)</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        onOrderCompleted={handleOrderCompleted}
      />

      <OrdersModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        orders={orders}
        onRefreshOrders={fetchOrders}
      />

      <DatabaseModal
        isOpen={isDbInspectorOpen}
        onClose={() => setIsDbInspectorOpen(false)}
        stats={dbStats}
        onResetDb={handleResetDb}
      />

      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        categories={categories}
        onProductCreated={(newProd) => {
          setProducts((prev) => [newProd, ...prev]);
          fetchCategories();
          fetchDbStats();
          showToast(`Added "${newProd.name}" to Database!`);
        }}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
