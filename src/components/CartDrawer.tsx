import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPrice, getProductById } from '../data/catalog';
import { FREE_SHIPPING_THRESHOLD, useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartShipping,
    cartTax,
    cartTotal,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
    updateCartQuantity,
    removeFromCart,
    navigateProduct,
    navigateShop,
  } = useStore();

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-[#25282D] bg-[#090A0C] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#25282D] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#B8C7D9]" />
                <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">Your Bag</h2>
                <span className="font-mono tabular-nums text-xs text-[#92969E]">({cartCount})</span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#92969E] transition-colors hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="border-b border-[#25282D] bg-[#111316]/60 px-6 py-3.5">
                <p className="text-xs text-[#92969E]">
                  {remainingForFreeShip === 0 ? (
                    <span className="text-[#B8C7D9] font-medium">
                      Complimentary express shipping unlocked.
                    </span>
                  ) : (
                    <>
                      Add{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#F5F5F5]">
                        {formatPrice(remainingForFreeShip)}
                      </span>{' '}
                      more for complimentary express shipping.
                    </>
                  )}
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#25282D]">
                  <div
                    className="h-full rounded-full bg-[#B8C7D9] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Item List */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-16">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#25282D] bg-[#111316] text-[#64748B]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="font-display mt-5 text-lg font-semibold text-[#F5F5F5]">
                    Your bag is empty
                  </h3>
                  <p className="mt-2 max-w-[26ch] text-sm text-[#92969E]">
                    Explore our latest hardware, wearables, and spatial audio releases.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigateShop({ category: 'all', newOnly: false });
                    }}
                    className="mt-6 rounded-full border border-[#25282D] bg-[#171A1F] px-6 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#64748B] hover:bg-[#F5F5F5] hover:text-[#090A0C] cursor-pointer"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    const finish =
                      product.finishes.find((f) => f.id === item.finishId) ?? product.finishes[0];
                    return (
                      <li
                        key={`${item.productId}-${item.finishId}`}
                        className="flex gap-4 rounded-2xl border border-[#25282D] bg-[#111316] p-3.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCartOpen(false);
                            navigateProduct(product.id);
                          }}
                          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#0E1013] cursor-pointer"
                        >
                          <ProductVisual
                            image={product.image}
                            visualType={product.visualType}
                            alt={product.name}
                            accentHex={finish.accentColor}
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setCartOpen(false);
                                navigateProduct(product.id);
                              }}
                              className="text-left text-sm font-semibold text-[#F5F5F5] hover:text-[#B8C7D9] truncate cursor-pointer"
                            >
                              {product.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.finishId)}
                              aria-label={`Remove ${product.name}`}
                              className="text-[#64748B] transition-colors hover:text-[#F5F5F5] cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#92969E]">{finish.name}</p>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="inline-flex items-center rounded-full border border-[#25282D] bg-[#090A0C]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.finishId, item.quantity - 1)
                                }
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#92969E] hover:text-[#F5F5F5] cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono tabular-nums w-6 text-center text-xs text-[#F5F5F5]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.finishId, item.quantity + 1)
                                }
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#92969E] hover:text-[#F5F5F5] cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono tabular-nums text-sm font-semibold text-[#F5F5F5]">
                              {formatPrice(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Totals & Checkout CTA */}
            {cart.length > 0 && (
              <div className="border-t border-[#25282D] bg-[#111316] px-6 py-5">
                <dl className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-[#92969E]">
                    <dt>Subtotal</dt>
                    <dd className="font-mono tabular-nums text-[#F5F5F5]">{formatPrice(cartSubtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-[#92969E]">
                    <dt>Express Shipping</dt>
                    <dd className="font-mono tabular-nums text-[#F5F5F5]">
                      {cartShipping === 0 ? 'Free' : formatPrice(cartShipping)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-[#92969E]">
                    <dt>Estimated Tax (8%)</dt>
                    <dd className="font-mono tabular-nums text-[#F5F5F5]">{formatPrice(cartTax)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#25282D] pt-3 text-base font-semibold text-[#F5F5F5]">
                    <dt>Total</dt>
                    <dd className="font-mono tabular-nums">{formatPrice(cartTotal)}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5F5F5] text-sm font-semibold text-[#090A0C] shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition-colors hover:bg-[#B8C7D9] cursor-pointer"
                >
                  Proceed to Guest Checkout
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
