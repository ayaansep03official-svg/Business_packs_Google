import { useMemo } from 'react';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { SortOption } from '../types/store';
import ProductCard from './ProductCard';

export default function ShopView() {
  const {
    selectedCategory,
    setSelectedCategory,
    onlyNewArrivals,
    setOnlyNewArrivals,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    navigateHome,
  } = useStore();

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (onlyNewArrivals && !p.isNew) return false;
      if (q) {
        const hay = `${p.name} ${p.subtitle} ${p.categoryLabel} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'popularity':
        sorted.sort((a, b) => b.popularity - a.popularity);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.popularity - a.popularity);
        break;
      default:
        break;
    }
    return sorted;
  }, [selectedCategory, onlyNewArrivals, searchQuery, sortBy]);

  const activeCategoryName =
    selectedCategory === 'all'
      ? onlyNewArrivals
        ? 'New Arrivals'
        : 'All Collections'
      : CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? 'Collection';

  const hasFilters =
    selectedCategory !== 'all' || onlyNewArrivals || searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 pb-10 border-b border-[#25282D]">
          <button
            type="button"
            onClick={() => navigateHome()}
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#92969E] transition-colors hover:text-[#F5F5F5] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </button>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="nx-editorial-kicker mb-3">NEXORA / Catalogue</p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
                {activeCategoryName}
              </h1>
              <p className="mt-1.5 text-sm text-[#92969E]">
                <span className="font-mono tabular-nums text-[#F5F5F5]">
                  {filteredProducts.length}
                </span>{' '}
                {filteredProducts.length === 1 ? 'product' : 'products'} available
                {onlyNewArrivals ? ' · Latest studio releases' : ''}
              </p>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setOnlyNewArrivals(false);
                  setSearchQuery('');
                  setSortBy('featured');
                }}
                className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#B8C7D9] transition-colors hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Search, Category Filter & Sort Toolbar */}
        <div className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name..."
                aria-label="Search products"
                className="h-11 w-full rounded-md border border-[#25282D] bg-[#111316] pr-9 pl-10 text-sm text-[#F5F5F5] placeholder:text-[#64748B] transition-colors focus:border-[#B8C7D9]/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#92969E] hover:text-[#F5F5F5] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort & New Arrivals Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setOnlyNewArrivals(!onlyNewArrivals)}
                className={`inline-flex h-11 items-center rounded-md border px-4 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  onlyNewArrivals
                    ? 'border-[#B8C7D9]/60 bg-[#171A1F] text-[#F5F5F5]'
                    : 'border-[#25282D] bg-[#111316] text-[#92969E] hover:border-[#64748B] hover:text-[#F5F5F5]'
                }`}
              >
                New Arrivals only
              </button>

              <div className="relative flex items-center">
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#64748B]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-11 appearance-none rounded-md border border-[#25282D] bg-[#111316] pr-9 pl-9 text-xs font-medium text-[#F5F5F5] focus:border-[#B8C7D9]/60 focus:outline-none cursor-pointer"
                >
                  <option value="featured" className="bg-[#111316]">Sort: Featured</option>
                  <option value="popularity" className="bg-[#111316]">Sort: Most Popular</option>
                  <option value="newest" className="bg-[#111316]">Sort: Newest First</option>
                  <option value="price-asc" className="bg-[#111316]">Price: Low to High</option>
                  <option value="price-desc" className="bg-[#111316]">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive Category Segmented Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-sm px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'border border-[#B8C7D9]/60 bg-[#171A1F] text-[#F5F5F5]'
                  : 'border border-[#25282D] bg-[#111316]/60 text-[#92969E] hover:text-[#F5F5F5] hover:border-[#64748B]'
              }`}
            >
              All ({PRODUCTS.length})
            </button>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              const matchCount = PRODUCTS.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-sm px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'border border-[#B8C7D9]/60 bg-[#171A1F] text-[#F5F5F5]'
                      : 'border border-[#25282D] bg-[#111316]/60 text-[#92969E] hover:text-[#F5F5F5] hover:border-[#64748B]'
                  }`}
                >
                  {cat.name} ({matchCount})
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        ) : (
          <div className="mt-16 flex flex-col items-center justify-center rounded-md border border-[#25282D] bg-[#111316] px-6 py-20 text-center">
            <Search className="h-8 w-8 text-[#64748B]" />
            <h2 className="font-display mt-4 text-xl font-semibold text-[#F5F5F5]">
              No matching products found
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[#92969E]">
              Try adjusting your search term or clearing the active category filter to explore the
              full NEXORA collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setOnlyNewArrivals(false);
                setSearchQuery('');
              }}
              className="mt-6 rounded-full border border-[#25282D] bg-[#171A1F] px-5 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#64748B] hover:bg-[#F5F5F5] hover:text-[#090A0C] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
