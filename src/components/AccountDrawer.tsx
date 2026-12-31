import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Package, User, X } from 'lucide-react';
import { formatPrice } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export default function AccountDrawer() {
  const { accountOpen, setAccountOpen, guestProfile, saveGuestProfile, orders } = useStore();
  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [form, setForm] = useState(guestProfile);

  useEffect(() => {
    if (accountOpen) {
      setForm(guestProfile);
      setTab(orders.length > 0 ? 'orders' : 'profile');
    }
  }, [accountOpen, guestProfile, orders.length]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    saveGuestProfile(form);
  };

  return (
    <AnimatePresence>
      {accountOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          onClick={() => setAccountOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Guest Account"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-[#25282D] bg-[#090A0C] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#25282D] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <User className="h-5 w-5 text-[#B8C7D9]" />
                <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">Guest Account</h2>
              </div>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                aria-label="Close account"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Segmented Tab */}
            <div className="px-6 pt-5">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#25282D] bg-[#111316] p-1">
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    tab === 'orders' ? 'bg-[#171A1F] text-[#F5F5F5]' : 'text-[#92969E] hover:text-[#F5F5F5]'
                  }`}
                >
                  Orders ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('profile')}
                  className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    tab === 'profile' ? 'bg-[#171A1F] text-[#F5F5F5]' : 'text-[#92969E] hover:text-[#F5F5F5]'
                  }`}
                >
                  Saved Details
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === 'orders' ? (
                orders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#25282D] bg-[#111316] text-[#64748B]">
                      <Package className="h-6 w-6" />
                    </div>
                    <h3 className="font-display mt-4 text-base font-semibold text-[#F5F5F5]">
                      No orders placed yet
                    </h3>
                    <p className="mt-1.5 max-w-[26ch] text-xs leading-relaxed text-[#92969E]">
                      Completed guest orders are saved securely in this browser so you can review
                      receipts anytime.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <article
                        key={order.id}
                        className="rounded-2xl border border-[#25282D] bg-[#111316] p-4"
                      >
                        <div className="flex items-center justify-between text-xs pb-3 border-b border-[#25282D]">
                          <span className="font-mono font-medium text-[#B8C7D9]">{order.id}</span>
                          <span className="text-[#92969E]">{order.placedAt}</span>
                        </div>
                        <ul className="mt-3 space-y-1.5 text-xs">
                          {order.items.map((item, idx) => (
                            <li
                              key={`${order.id}-${idx}`}
                              className="flex justify-between gap-3 text-[#92969E]"
                            >
                              <span className="truncate">
                                {item.quantity}× {item.name} ({item.finishName})
                              </span>
                              <span className="font-mono tabular-nums text-[#F5F5F5] shrink-0">
                                {formatPrice(item.unitPrice * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3.5 flex items-center justify-between border-t border-[#25282D] pt-3 text-sm">
                          <span className="text-xs text-[#92969E]">{order.status}</span>
                          <span className="font-mono tabular-nums font-semibold text-[#F5F5F5]">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )
              ) : (
                <form onSubmit={handleSave} className="space-y-4">
                  <p className="text-xs text-[#92969E]">
                    Saved locally to speed up guest checkout. Nothing leaves your device.
                  </p>
                  <label className="block text-xs text-[#92969E]">
                    Full Name
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs text-[#92969E]">
                    Email Address
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                    />
                  </label>
                  <label className="block text-xs text-[#92969E]">
                    Address
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs text-[#92969E]">
                      City
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className="mt-1.5 h-10 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs text-[#92969E]">
                      Postal Code
                      <input
                        type="text"
                        value={form.postalCode}
                        onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                        className="mt-1.5 h-10 w-full rounded-xl border border-[#25282D] bg-[#111316] px-3 text-sm text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="mt-2 h-11 w-full rounded-full bg-[#F5F5F5] text-sm font-semibold text-[#090A0C] cursor-pointer hover:bg-[#B8C7D9] transition-colors"
                  >
                    Save Preferences
                  </button>
                </form>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
