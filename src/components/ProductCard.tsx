import React from 'react';
import { Star, Plus, Minus, Check, ShoppingCart } from 'lucide-react';
import { Product } from '../types.ts';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantityInCart,
  onAddToCart,
  onUpdateQuantity,
  onSelectProduct,
}) => {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div
      id={`product-card-${product.id}`}
      className="group relative flex flex-col bg-white border border-zinc-200 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-200"
    >
      {/* Product Image Box */}
      <div 
        onClick={() => onSelectProduct(product)}
        className="relative aspect-square w-full bg-zinc-100 overflow-hidden cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Category tag */}
        <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase rounded-full bg-white/90 backdrop-blur-sm text-zinc-800 shadow-xs">
          {product.category}
        </span>

        {/* Stock Badge */}
        {isOutOfStock ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-rose-500 text-white">
            Sold Out
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 right-3 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-500 text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        {/* Rating & reviews */}
        <div className="flex items-center gap-1.5 mb-1.5 text-xs text-zinc-500">
          <div className="flex items-center text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="font-semibold text-zinc-700">{product.rating}</span>
          <span>({product.reviewsCount})</span>
          <span className="mx-1 text-zinc-300">•</span>
          <span className="text-zinc-500">{product.stock} in stock</span>
        </div>

        {/* Title */}
        <h3
          onClick={() => onSelectProduct(product)}
          className="text-base font-semibold text-zinc-900 group-hover:text-emerald-600 transition-colors line-clamp-1 cursor-pointer"
        >
          {product.name}
        </h3>

        {/* Description snippet */}
        <p className="mt-1 text-xs text-zinc-500 line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-zinc-400 font-medium">Price</span>
            <p className="text-lg font-bold text-zinc-900">
              ${product.price.toFixed(2)}
            </p>
          </div>

          <div>
            {quantityInCart > 0 ? (
              <div className="inline-flex items-center rounded-xl bg-zinc-100 border border-zinc-200 p-1">
                <button
                  id={`decrement-cart-${product.id}`}
                  onClick={() => onUpdateQuantity(product.id, quantityInCart - 1)}
                  className="w-7 h-7 rounded-lg bg-white text-zinc-700 hover:bg-zinc-200 flex items-center justify-center transition shadow-2xs"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center text-xs font-bold text-zinc-900">
                  {quantityInCart}
                </span>
                <button
                  id={`increment-cart-${product.id}`}
                  disabled={quantityInCart >= product.stock}
                  onClick={() => onUpdateQuantity(product.id, quantityInCart + 1)}
                  className="w-7 h-7 rounded-lg bg-white text-zinc-700 hover:bg-zinc-200 disabled:opacity-40 flex items-center justify-center transition shadow-2xs"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id={`add-to-cart-${product.id}`}
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold rounded-xl transition shadow-xs"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
