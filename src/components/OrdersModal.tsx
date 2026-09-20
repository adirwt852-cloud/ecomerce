import React from 'react';
import { X, PackageCheck, Calendar, Clock, DollarSign, RefreshCw } from 'lucide-react';
import { Order } from '../types.ts';

interface OrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  onRefreshOrders: () => void;
}

export const OrdersModal: React.FC<OrdersModalProps> = ({
  isOpen,
  onClose,
  orders,
  onRefreshOrders,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-zinc-900">Database Orders</h3>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
              {orders.length} in DB
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefreshOrders}
              className="p-1.5 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition"
              title="Refresh from backend"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <PackageCheck className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-zinc-700">No orders recorded in database yet</p>
              <p className="text-xs text-zinc-400 mt-1">
                Add products to cart and complete checkout to see them persist here.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="p-4 border border-zinc-200 rounded-xl bg-zinc-50/50 hover:bg-zinc-50 transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-zinc-900 bg-zinc-200 px-2 py-0.5 rounded">
                      {order.id}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        order.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-zinc-400">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="text-xs text-zinc-600">
                  Customer: <strong className="text-zinc-800">{order.customer.name}</strong> ({order.customer.email})
                </div>

                {/* Items */}
                <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200 py-1.5 space-y-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs py-1">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-400">{item.quantity}x</span>
                        <span className="font-medium text-zinc-800">{item.product.name}</span>
                      </div>
                      <span className="text-zinc-600">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center text-xs font-semibold text-zinc-900">
                  <span className="text-zinc-500">Total Billed:</span>
                  <span className="text-sm font-bold text-emerald-700">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
