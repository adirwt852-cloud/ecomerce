import React, { useState } from 'react';
import { X, CheckCircle2, Loader2, CreditCard, ShieldCheck, ArrowRight } from 'lucide-react';
import { CartItem, order, OrderCustomer } from '../types.ts';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onOrderCompleted: (order: orderrder) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onOrderComplere,
}) => {
  const [customer, setCustomer] = useState<OrderCustomer>({
    name: 'Alex Johnson',
    email: 'alex.j@example.com',
    address: '452 Broadway Avenue',
    city: 'San Francisco',
    zip: '94107',
  });

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'cod'>('card');
  const [isLoading, setIsLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<order | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = Math.round((subtotal + tax + shipping) * 100) / 100;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.name.trim() || !customer.email.trim() || !customer.address.trim()) {
      setError('Please fill in all shipping details');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          items,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to process order in backend');
      }

      const orderData: Order = await res.json();
      setPlacedOrder(orderData);
      onOrderCompleted(orderData);
    } catch (err: any) {
      setError(err.message || 'Error communicating with database backend');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-zinc-200 overflow-hidden">
        {placedOrder ? (
          /* Order Confirmation Screen */
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Database Order Recorded
            </span>
            <h2 className="text-2xl font-bold text-zinc-900 mt-1">Thank you for your order!</h2>
            <p className="text-xs text-zinc-500 mt-1">
              Order reference: <strong className="text-zinc-800 font-mono">{placedOrder.id}</strong>
            </p>

            <div className="mt-6 p-4 bg-zinc-50 border border-zinc-200 rounded-xl text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-500">Recipient:</span>
                <span className="font-semibold text-zinc-800">{placedOrder.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Delivery to:</span>
                <span className="font-semibold text-zinc-800">
                  {placedOrder.customer.address}, {placedOrder.customer.city} {placedOrder.customer.zip}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Items Ordered:</span>
                <span className="font-semibold text-zinc-800">
                  {placedOrder.items.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-200">
                <span className="text-zinc-700 font-bold">Total Charged:</span>
                <span className="text-emerald-700 font-bold text-sm">${placedOrder.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">DB Status:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium capitalize">
                  {placedOrder.status}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                id="close-confirmation-modal"
                onClick={() => {
                  setPlacedOrder(null);
                  onClose();
                }}
                className="flex-1 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-xl transition"
              >
                Back to Store
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <div>
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-zinc-900">Secure Checkout</h3>
                <p className="text-xs text-zinc-500">
                  Backend API & Database Order Processing
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Customer Shipping Fields */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  1. Shipping Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
                    <input
                      required
                      type="text"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Street Address</label>
                  <input
                    required
                    type="text"
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">City</label>
                    <input
                      required
                      type="text"
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Postal Code</label>
                    <input
                      required
                      type="text"
                      value={customer.zip}
                      onChange={(e) => setCustomer({ ...customer, zip: e.target.value })}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                  2. Payment Method
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'card', label: 'Credit Card', icon: CreditCard },
                    { id: 'apple_pay', label: 'Digital Pay', icon: ShieldCheck },
                    { id: 'cod', label: 'Cash on Delivery', icon: CheckCircle2 },
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id as any)}
                      className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition ${
                        paymentMethod === method.id
                          ? 'border-emerald-600 bg-emerald-50/40 text-emerald-900 font-semibold'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      <method.icon className="w-4 h-4" />
                      <span>{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Order total & CTA */}
              <div className="pt-3 border-t border-zinc-200">
                <div className="flex items-center justify-between text-xs text-zinc-600 mb-3">
                  <span>Order Total ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="text-base font-bold text-zinc-900">${total.toFixed(2)}</span>
                </div>

                <button
                  id="submit-order-button"
                  type="submit"
                  disabled={isLoading || items.length === 0}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Writing to Database & Finalizing...</span>
                    </>
                  ) : (
                    <>
                      <span>Place Order (${total.toFixed(2)})</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
