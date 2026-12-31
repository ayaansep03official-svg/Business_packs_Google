import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPrice, getProductById } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';

export default function WishlistDrawer() {
  const {
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
    navigateProduct,
    navigateShop,
  } = useStore();

  return (
    <AnimatePresence>
      {wishlistOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          onClick={() => setWishlistOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Wishlist"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-[#25282D] bg-[#090A0C] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#25282D] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 text-[#B8C7D9]" />
                <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">Wishlist</h2>
                <span className="font-mono tabular-nums text-xs text-[#92969E]">
                  ({wishlist.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {wishlist.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#25282D] bg-[#111316] text-[#64748B]">
                    <Heart className="h-7 w-7" />
                  </div>
                  <h3 className="font-display mt-5 text-lg font-semibold text-[#F5F5F5]">
                    No saved items yet
                  </h3>
                  <p className="mt-2 max-w-[26ch] text-sm text-[#92969E]">
                    Tap the heart icon on any product to curate your personal collection.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setWishlistOpen(false);
                      navigateShop({ category: 'all', newOnly: false });
                    }}
                    className="mt-6 rounded-full border border-[#25282D] bg-[#171A1F] px-6 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#64748B] hover:bg-[#F5F5F5] hover:text-[#090A0C] cursor-pointer"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {wishlist.map((id) => {
                    const product = getProductById(id);
                    if (!product) return null;
                    return (
                      <li
                        key={id}
                        className="flex gap-4 rounded-2xl border border-[#25282D] bg-[#111316] p-3.5"
                      >
                        <button
                          type="button"
                          onClick={() => navigateProduct(product.id)}
                          className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#0E1013] cursor-pointer"
                        >
                          <ProductVisual
                            image={product.image}
                            visualType={product.visualType}
                            alt={product.name}
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => navigateProduct(product.id)}
                              className="truncate text-left text-sm font-semibold text-[#F5F5F5] hover:text-[#B8C7D9] cursor-pointer"
                            >
                              {product.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              aria-label={`Remove ${product.name} from wishlist`}
                              className="text-[#64748B] hover:text-[#F5F5F5] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <span className="font-mono tabular-nums mt-0.5 text-xs text-[#92969E]">
                            {formatPrice(product.price)}
                          </span>
                          <div className="mt-auto pt-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(product.id, product.finishes[0].id, 1, true);
                                setWishlistOpen(false);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#25282D] bg-[#171A1F] px-3.5 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#F5F5F5] hover:bg-[#F5F5F5] hover:text-[#090A0C] cursor-pointer"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              Move to Bag
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
