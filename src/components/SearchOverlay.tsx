import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { CATEGORIES, formatPrice, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen, navigateProduct, navigateShop } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter((p) =>
      `${p.name} ${p.subtitle} ${p.categoryLabel} ${p.description}`.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-md"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search NEXORA"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#25282D] bg-[#111316] shadow-[0_32px_80px_rgba(0,0,0,0.72)]"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 border-b border-[#25282D] px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-[#B8C7D9]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    setSearchOpen(false);
                    navigateShop({ category: 'all', query: query.trim() });
                  }
                }}
                placeholder="Search headphones, watches, keyboards, sneakers..."
                className="flex-1 bg-transparent text-base text-[#F5F5F5] placeholder:text-[#64748B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Category Shortcuts */}
            <div className="flex items-center gap-2 overflow-x-auto border-b border-[#25282D] px-5 py-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigateShop({ category: cat.id, newOnly: false, query: '' });
                  }}
                  className="rounded-full border border-[#25282D] bg-[#171A1F]/70 px-3 py-1 text-xs text-[#92969E] whitespace-nowrap shrink-0 transition-colors hover:border-[#64748B] hover:text-[#F5F5F5] cursor-pointer"
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="max-h-[420px] overflow-y-auto p-4">
              <p className="px-2 pb-2 text-[11px] uppercase tracking-[0.16em] text-[#64748B]">
                {query.trim() ? `Matches (${matches.length})` : 'Popular Releases'}
              </p>

              {matches.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#92969E]">
                  No products match “{query}”.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {matches.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => navigateProduct(product.id)}
                      className="flex items-center gap-3.5 rounded-2xl border border-transparent p-2.5 text-left transition-colors hover:border-[#25282D] hover:bg-[#171A1F] cursor-pointer"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#0E1013]">
                        <ProductVisual
                          image={product.image}
                          visualType={product.visualType}
                          alt={product.name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#F5F5F5]">{product.name}</p>
                        <p className="text-xs text-[#92969E]">{product.categoryLabel}</p>
                        <p className="font-mono tabular-nums mt-0.5 text-xs text-[#B8C7D9]">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {query.trim() && matches.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigateShop({ category: 'all', query: query.trim() });
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#25282D] bg-[#171A1F] py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#64748B] cursor-pointer"
                >
                  View all results in Shop
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
