import React from 'react';
import { ShoppingBag, Search, Database as DbIcon, Package, Plus, Sparkles } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenDbInspector: () => void;
  onOpenAddProduct: () => void;
  ordersCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  cartCount,
  cartTotal,
  onOpenCart,
  onOpenOrders,
  onOpenDbInspector,
  onOpenAddProduct,
  ordersCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center shadow-sm">
              <ShoppingBag className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-zinc-900 flex items-center gap-1.5">
                SimpleShop
                <span className="text-xs px-2 py-0.5 font-medium rounded-full bg-emerald-100 text-emerald-800">
                  Full-Stack
                </span>
              </span>
              <p className="text-xs text-zinc-500 hidden sm:block">
                Express Backend + Live DB
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="search-products-input"
                type="text"
                placeholder="Search products, categories, features..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* DB Status Inspector */}
            <button
              id="db-inspector-button"
              onClick={onOpenDbInspector}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition"
              title="Inspect backend database records"
            >
              <DbIcon className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">DB Inspector</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </button>

            {/* Orders History */}
            <button
              id="view-orders-button"
              onClick={onOpenOrders}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition"
            >
              <Package className="w-3.5 h-3.5 text-zinc-600" />
              <span className="hidden sm:inline">Orders</span>
              {ordersCount > 0 && (
                <span className="px-1.5 py-0.2 bg-zinc-800 text-white rounded-full text-[10px]">
                  {ordersCount}
                </span>
              )}
            </button>

            {/* Add Product to DB */}
            <button
              id="add-product-button"
              onClick={onOpenAddProduct}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>

            {/* Cart Button */}
            <button
              id="cart-drawer-button"
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold bg-white text-emerald-700 rounded-full">
                  {cartCount}
                </span>
              )}
              {cartTotal > 0 && (
                <span className="hidden xl:inline text-xs font-medium text-emerald-100 border-l border-emerald-500 pl-2">
                  ${cartTotal.toFixed(2)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Input */}
        <div className="pb-3 md:hidden">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="mobile-search-products-input"
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-xl text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
