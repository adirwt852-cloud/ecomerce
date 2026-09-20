import React, { useState } from 'react';
import { X, Star, ShoppingBag, Truck, ShieldCheck, Check } from 'lucide-react';
import { Product } from '../types.ts';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, qty);
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-zinc-200 overflow-hidden flex flex-col md:flex-row">
        {/* Product Image */}
        <div className="md:w-1/2 aspect-square bg-zinc-100 relative">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="md:hidden absolute top-3 right-3 p-1.5 bg-black/40 text-white rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Details */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider rounded-full bg-zinc-100 text-zinc-700">
                {product.category}
              </span>
              <button
                onClick={onClose}
                className="hidden md:block p-1 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-xl font-bold text-zinc-900 mt-2">{product.name}</h2>

            <div className="flex items-center gap-1.5 mt-2 text-xs text-zinc-500">
              <div className="flex items-center text-amber-500">
                <Star className="w-4 h-4 fill-current" />
              </div>
              <span className="font-semibold text-zinc-800">{product.rating}</span>
              <span>({product.reviewsCount} customer reviews)</span>
            </div>

            <div className="mt-4">
              <span className="text-2xl font-bold text-zinc-900">
                ${product.price.toFixed(2)}
              </span>
            </div>

            <p className="mt-3 text-xs text-zinc-600 leading-relaxed">
              {product.description}
            </p>

            <div className="mt-4 pt-3 border-t border-zinc-100 space-y-2 text-[11px] text-zinc-500">
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Fast express delivery available</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified in backend database ({product.stock} units left)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center gap-3">
            <div className="flex items-center border border-zinc-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3 py-2 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold"
              >
                -
              </button>
              <span className="px-3 py-2 text-xs font-bold">{qty}</span>
              <button
                onClick={() => setQty(Math.min(product.stock, qty + 1))}
                className="px-3 py-2 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-300 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
            >
              {addedAnimation ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add {qty} to Cart (${(product.price * qty).toFixed(2)})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
