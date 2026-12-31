import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, Truck, Wallet, X } from 'lucide-react';
import { formatPrice } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { GuestProfile, OrderRecord } from '../types/store';

export default function CheckoutDrawer() {
  const {
    checkoutOpen,
    setCheckoutOpen,
    cart,
    cartSubtotal,
    cartShipping,
    cartTax,
    cartTotal,
    guestProfile,
    placeOrder,
    setAccountOpen,
  } = useStore();

  const [step, setStep] = useState<'shipping' | 'payment' | 'confirmed'>('shipping');
  const [form, setForm] = useState<GuestProfile>(guestProfile);
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord['paymentMethod']>('Card');
  const [cardLast4, setCardLast4] = useState('4242');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (checkoutOpen) {
      setForm(guestProfile);
      setStep('shipping');
      setError('');
      setConfirmedOrder(null);
    }
  }, [checkoutOpen, guestProfile]);

  const handleShippingNext = (e: FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.address.trim() || !form.city.trim()) {
      setError('Please complete all required shipping fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address for your receipt.');
      return;
    }
    setError('');
    setStep('payment');
  };

  const handlePlaceOrder = () => {
    const order = placeOrder(form, paymentMethod);
    setConfirmedOrder(order);
    setStep('confirmed');
  };

  return (
    <AnimatePresence>
      {checkoutOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          onClick={() => setCheckoutOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Guest Checkout"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-lg flex-col border-l border-[#25282D] bg-[#090A0C] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#25282D] px-6 py-5">
              <div className="flex items-center gap-2.5">
                {step === 'payment' && (
                  <button
                    type="button"
                    onClick={() => setStep('shipping')}
                    aria-label="Back to shipping"
                    className="mr-1 flex h-8 w-8 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">
                  {step === 'shipping'
                    ? 'Guest Checkout · Shipping'
                    : step === 'payment'
                      ? 'Payment & Review'
                      : 'Order Confirmed'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Close checkout"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {step === 'confirmed' && confirmedOrder ? (
                <div className="flex flex-col items-center text-center py-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#B8C7D9]/12 text-[#B8C7D9] ring-1 ring-[#B8C7D9]/35">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <p className="font-mono mt-5 text-xs tracking-[0.18em] text-[#B8C7D9] uppercase">
                    Order {confirmedOrder.id}
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#F5F5F5]">
                    Thank you, {confirmedOrder.shipping.fullName.split(' ')[0]}.
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-[#92969E]">
                    Your order is confirmed and saved to your browser order history. A simulated
                    receipt summary has been recorded for{' '}
                    <span className="text-[#F5F5F5]">{confirmedOrder.shipping.email}</span>.
                  </p>

                  <div className="mt-8 w-full rounded-2xl border border-[#25282D] bg-[#111316] p-5 text-left">
                    <div className="flex items-center justify-between text-xs text-[#92969E] pb-3 border-b border-[#25282D]">
                      <span>{confirmedOrder.placedAt}</span>
                      <span>{confirmedOrder.paymentMethod}</span>
                    </div>
                    <ul className="mt-3 space-y-2 text-sm">
                      {confirmedOrder.items.map((item) => (
                        <li
                          key={`${item.productId}-${item.finishName}`}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-[#92969E] truncate">
                            {item.quantity}× {item.name} ({item.finishName})
                          </span>
                          <span className="font-mono tabular-nums text-[#F5F5F5] shrink-0">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex items-center justify-between border-t border-[#25282D] pt-3 text-base font-semibold text-[#F5F5F5]">
                      <span>Total Paid</span>
                      <span className="font-mono tabular-nums">
                        {formatPrice(confirmedOrder.total)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex w-full flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutOpen(false);
                        setAccountOpen(true);
                      }}
                      className="h-11 w-full rounded-full bg-[#F5F5F5] text-sm font-semibold text-[#090A0C] transition-colors hover:bg-[#B8C7D9] cursor-pointer"
                    >
                      View Order History
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(false)}
                      className="h-11 w-full rounded-full border border-[#25282D] text-sm text-[#92969E] hover:border-[#64748B] hover:text-[#F5F5F5] cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center text-sm text-[#92969E]">
                  Your shopping bag is currently empty.
                </div>
              ) : step === 'shipping' ? (
                <form id="nexora-shipping-form" onSubmit={handleShippingNext} className="space-y-4">
                  <div className="flex items-center gap-2 rounded-xl border border-[#25282D] bg-[#111316] px-4 py-3 text-xs text-[#92969E]">
                    <Lock className="h-3.5 w-3.5 text-[#B8C7D9] shrink-0" />
                    No account required. Details are stored locally in your browser.
                  </div>

                  {error && (
                    <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                      {error}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="sm:col-span-2 block text-xs text-[#92969E]">
                      Full Name *
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Alex Morgan"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>

                    <label className="block text-xs text-[#92969E]">
                      Email Address *
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="alex@example.com"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>

                    <label className="block text-xs text-[#92969E]">
                      Phone Number
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+1 555 014 8820"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>

                    <label className="sm:col-span-2 block text-xs text-[#92969E]">
                      Street Address *
                      <input
                        type="text"
                        required
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="480 Mercer Avenue, Suite 12"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>

                    <label className="block text-xs text-[#92969E]">
                      City *
                      <input
                        type="text"
                        required
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        placeholder="New York"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>

                    <label className="block text-xs text-[#92969E]">
                      Postal Code
                      <input
                        type="text"
                        value={form.postalCode}
                        onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                        placeholder="10012"
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>

                    <label className="sm:col-span-2 block text-xs text-[#92969E]">
                      Country
                      <input
                        type="text"
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3.5 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-[#92969E]">
                      Payment Method (Demo Checkout)
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-2.5">
                      {(
                        [
                          { id: 'Card', label: 'Credit / Debit Card', icon: CreditCard },
                          { id: 'Express Wallet', label: 'Express Digital Wallet', icon: Wallet },
                          { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Truck },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = paymentMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors cursor-pointer ${
                              active
                                ? 'border-[#B8C7D9]/65 bg-[#171A1F] text-[#F5F5F5]'
                                : 'border-[#25282D] bg-[#111316] text-[#92969E] hover:border-[#64748B] hover:text-[#F5F5F5]'
                            }`}
                          >
                            <Icon className="h-4 w-4 text-[#B8C7D9]" />
                            <span className="font-medium">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {paymentMethod === 'Card' && (
                    <div className="rounded-xl border border-[#25282D] bg-[#111316] p-4">
                      <label className="block text-xs text-[#92969E]">
                        Reference Digits (No real charge processed)
                        <input
                          type="text"
                          maxLength={4}
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                          className="font-mono mt-1.5 h-10 w-28 rounded-lg border border-[#25282D] bg-[#090A0C] px-3 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                        />
                      </label>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#25282D] bg-[#111316] p-5 text-sm">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#64748B]">Deliver to</p>
                    <p className="mt-2 font-medium text-[#F5F5F5]">{form.fullName}</p>
                    <p className="mt-0.5 text-xs text-[#92969E]">
                      {form.address}, {form.city} {form.postalCode} · {form.country}
                    </p>
                    <dl className="mt-4 space-y-1.5 border-t border-[#25282D] pt-4 text-xs">
                      <div className="flex justify-between text-[#92969E]">
                        <dt>Subtotal</dt>
                        <dd className="font-mono tabular-nums text-[#F5F5F5]">{formatPrice(cartSubtotal)}</dd>
                      </div>
                      <div className="flex justify-between text-[#92969E]">
                        <dt>Shipping</dt>
                        <dd className="font-mono tabular-nums text-[#F5F5F5]">
                          {cartShipping === 0 ? 'Free' : formatPrice(cartShipping)}
                        </dd>
                      </div>
                      <div className="flex justify-between text-[#92969E]">
                        <dt>Tax (8%)</dt>
                        <dd className="font-mono tabular-nums text-[#F5F5F5]">{formatPrice(cartTax)}</dd>
                      </div>
                      <div className="flex justify-between pt-2 text-sm font-semibold text-[#F5F5F5]">
                        <dt>Total</dt>
                        <dd className="font-mono tabular-nums">{formatPrice(cartTotal)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action */}
            {cart.length > 0 && step !== 'confirmed' && (
              <div className="border-t border-[#25282D] bg-[#111316] px-6 py-5">
                {step === 'shipping' ? (
                  <button
                    type="submit"
                    form="nexora-shipping-form"
                    className="h-12 w-full rounded-full bg-[#F5F5F5] text-sm font-semibold text-[#090A0C] cursor-pointer hover:bg-[#B8C7D9] transition-colors"
                  >
                    Continue to Payment · {formatPrice(cartTotal)}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    className="h-12 w-full rounded-full bg-[#F5F5F5] text-sm font-semibold text-[#090A0C] cursor-pointer hover:bg-[#B8C7D9] transition-colors"
                  >
                    Confirm Order · {formatPrice(cartTotal)}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
