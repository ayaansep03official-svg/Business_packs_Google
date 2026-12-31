import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getProductById, HERO_HEADPHONE_FINISHES } from '../data/catalog';
import type {
  CartItem,
  CategoryId,
  FlyToCartItem,
  GuestProfile,
  InfoModalType,
  OrderRecord,
  ProductReview,
  SortOption,
  ToastItem,
  ViewMode,
} from '../types/store';

const STORAGE_KEYS = {
  cart: 'nexora_cart_v1',
  wishlist: 'nexora_wishlist_v1',
  orders: 'nexora_orders_v1',
  profile: 'nexora_profile_v1',
  newsletter: 'nexora_newsletter_v1',
  reviews: 'nexora_reviews_v1',
};

const DEFAULT_PROFILE: GuestProfile = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'United States',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const FREE_SHIPPING_THRESHOLD = 250;
export const STANDARD_SHIPPING_FEE = 18;
export const TAX_RATE = 0.08;

interface StoreContextValue {
  // Navigation
  view: ViewMode;
  activeProductId: string | null;
  selectedCategory: CategoryId | 'all';
  onlyNewArrivals: boolean;
  searchQuery: string;
  sortBy: SortOption;
  navigateHome: (scrollTarget?: string) => void;
  navigateShop: (opts?: { category?: CategoryId | 'all'; newOnly?: boolean; query?: string }) => void;
  navigateProduct: (productId: string) => void;
  setSelectedCategory: (cat: CategoryId | 'all') => void;
  setOnlyNewArrivals: (val: boolean) => void;
  setSearchQuery: (q: string) => void;
  setSortBy: (s: SortOption) => void;

  // Hero finish
  heroFinishId: string;
  setHeroFinishId: (id: string) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartShipping: number;
  cartTax: number;
  cartTotal: number;
  addToCart: (productId: string, finishId?: string, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: string, finishId: string) => void;
  updateCartQuantity: (productId: string, finishId: string, quantity: number) => void;
  clearCart: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Orders & Guest Profile
  orders: OrderRecord[];
  guestProfile: GuestProfile;
  saveGuestProfile: (profile: GuestProfile) => void;
  placeOrder: (
    shipping: GuestProfile,
    paymentMethod: OrderRecord['paymentMethod'],
  ) => OrderRecord;

  // Reviews
  customReviews: Record<string, ProductReview[]>;
  addReview: (productId: string, author: string, rating: number, comment: string) => void;

  // Newsletter
  newsletterEmail: string | null;
  subscribeNewsletter: (email: string) => boolean;

  // Drawers & Modals
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  infoModal: InfoModalType;
  setInfoModal: (modal: InfoModalType) => void;

  // Toasts
  toasts: ToastItem[];
  pushToast: (message: string, detail?: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;

  // Animated Add-to-Cart feedback
  flyItems: FlyToCartItem[];
  cartPulseKey: number;
  registerCartTarget: (el: HTMLElement | null) => void;
  triggerFlyToCart: (productId: string, sourceRect?: DOMRect | null, accentHex?: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ViewMode>('home');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [onlyNewArrivals, setOnlyNewArrivals] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [heroFinishId, setHeroFinishId] = useState<string>(HERO_HEADPHONE_FINISHES[0].id);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, []),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, []),
  );
  const [guestProfile, setGuestProfile] = useState<GuestProfile>(() =>
    readStorage<GuestProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE),
  );
  const [newsletterEmail, setNewsletterEmail] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.newsletter, null),
  );
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>(() =>
    readStorage<Record<string, ProductReview[]>>(STORAGE_KEYS.reviews, {}),
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [flyItems, setFlyItems] = useState<FlyToCartItem[]>([]);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const cartTargetRef = useRef<HTMLElement | null>(null);

  const registerCartTarget = useCallback((el: HTMLElement | null) => {
    cartTargetRef.current = el;
  }, []);

  const triggerFlyToCart = useCallback(
    (productId: string, sourceRect?: DOMRect | null, accentHex?: string) => {
      const targetEl = cartTargetRef.current;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!targetEl || !sourceRect || prefersReducedMotion) {
        setCartPulseKey((k) => k + 1);
        return;
      }
      const product = getProductById(productId);
      const targetRect = targetEl.getBoundingClientRect();
      const id = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: FlyToCartItem = {
        id,
        fromX: sourceRect.left + sourceRect.width / 2,
        fromY: sourceRect.top + sourceRect.height / 2,
        toX: targetRect.left + targetRect.width / 2,
        toY: targetRect.top + targetRect.height / 2,
        image: product?.image,
        accentHex: accentHex ?? product?.finishes[0]?.accentColor,
      };
      setFlyItems((prev) => [...prev.slice(-3), item]);
      window.setTimeout(() => {
        setCartPulseKey((k) => k + 1);
        setFlyItems((prev) => prev.filter((f) => f.id !== id));
      }, 660);
    },
    [],
  );

  // Persist slices to localStorage
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.profile, guestProfile), [guestProfile]);
  useEffect(() => writeStorage(STORAGE_KEYS.newsletter, newsletterEmail), [newsletterEmail]);
  useEffect(() => writeStorage(STORAGE_KEYS.reviews, customReviews), [customReviews]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, detail?: string, tone: ToastItem['tone'] = 'default') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [],
  );

  // Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setInfoModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigateHome = useCallback((scrollTarget?: string) => {
    setView('home');
    setActiveProductId(null);
    if (scrollTarget) {
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(scrollTarget);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 12) {
          window.setTimeout(tryScroll, 80);
        }
      };
      window.setTimeout(tryScroll, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateShop = useCallback(
    (opts?: { category?: CategoryId | 'all'; newOnly?: boolean; query?: string }) => {
      if (opts?.category !== undefined) setSelectedCategory(opts.category);
      else setSelectedCategory('all');
      setOnlyNewArrivals(Boolean(opts?.newOnly));
      if (opts?.query !== undefined) setSearchQuery(opts.query);
      setView('shop');
      setActiveProductId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const navigateProduct = useCallback((productId: string) => {
    setActiveProductId(productId);
    setView('product');
    setSearchOpen(false);
    setWishlistOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (productId: string, finishId?: string, quantity = 1, openDrawer = true) => {
      const product = getProductById(productId);
      if (!product) return;
      const chosenFinish = finishId
        ? product.finishes.find((f) => f.id === finishId) ?? product.finishes[0]
        : product.finishes[0];

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === productId && item.finishId === chosenFinish.id,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
          return next;
        }
        return [
          ...prev,
          {
            productId,
            finishId: chosenFinish.id,
            quantity: Math.min(20, quantity),
            unitPrice: product.price,
          },
        ];
      });

      if (openDrawer) {
        setCartPulseKey((k) => k + 1);
        setCartOpen(true);
      } else {
        setCartPulseKey((k) => k + 1);
        pushToast(`Added ${product.name}`, chosenFinish.name, 'accent');
      }
    },
    [pushToast],
  );

  const removeFromCart = useCallback(
    (productId: string, finishId: string) => {
      const product = getProductById(productId);
      setCart((prev) =>
        prev.filter((item) => !(item.productId === productId && item.finishId === finishId)),
      );
      if (product) pushToast(`Removed ${product.name}`, 'Updated shopping bag');
    },
    [pushToast],
  );

  const updateCartQuantity = useCallback((productId: string, finishId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((item) => !(item.productId === productId && item.finishId === finishId)),
      );
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.finishId === finishId
          ? { ...item, quantity: Math.min(20, quantity) }
          : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (product) {
          pushToast(
            exists ? `Removed from Wishlist` : `Saved to Wishlist`,
            product.name,
            exists ? 'default' : 'accent',
          );
        }
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [pushToast],
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart],
  );
  const cartShipping = useMemo(
    () => (cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE),
    [cartSubtotal],
  );
  const cartTax = useMemo(() => Math.round(cartSubtotal * TAX_RATE * 100) / 100, [cartSubtotal]);
  const cartTotal = useMemo(
    () => Math.round((cartSubtotal + cartShipping + cartTax) * 100) / 100,
    [cartSubtotal, cartShipping, cartTax],
  );

  const saveGuestProfile = useCallback(
    (profile: GuestProfile) => {
      setGuestProfile(profile);
      pushToast('Profile preferences saved', 'Stored locally in this browser', 'accent');
    },
    [pushToast],
  );

  const placeOrder = useCallback(
    (shipping: GuestProfile, paymentMethod: OrderRecord['paymentMethod']): OrderRecord => {
      const items = cart.map((item) => {
        const product = getProductById(item.productId);
        const finish = product?.finishes.find((f) => f.id === item.finishId);
        return {
          productId: item.productId,
          name: product?.name ?? 'NEXORA Item',
          finishName: finish?.name ?? 'Standard',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          image: product?.image,
          visualType: product?.visualType,
        };
      });

      const order: OrderRecord = {
        id: `NX-${Math.floor(100000 + Math.random() * 899999)}`,
        placedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        status: 'Confirmed',
        items,
        shipping,
        paymentMethod,
        subtotal: cartSubtotal,
        shippingFee: cartShipping,
        tax: cartTax,
        total: cartTotal,
      };

      setOrders((prev) => [order, ...prev]);
      setGuestProfile(shipping);
      setCart([]);
      pushToast(`Order ${order.id} confirmed`, 'Receipt saved to your account', 'accent');
      return order;
    },
    [cart, cartSubtotal, cartShipping, cartTax, cartTotal, pushToast],
  );

  const addReview = useCallback(
    (productId: string, author: string, rating: number, comment: string) => {
      const review: ProductReview = {
        id: `rev-${Date.now()}`,
        author: author.trim() || 'Guest Customer',
        role: 'Verified Buyer',
        rating,
        date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        comment: comment.trim(),
        verified: true,
      };
      setCustomReviews((prev) => ({
        ...prev,
        [productId]: [review, ...(prev[productId] ?? [])],
      }));
      pushToast('Review published', 'Thank you for sharing your feedback', 'accent');
    },
    [pushToast],
  );

  const subscribeNewsletter = useCallback(
    (email: string): boolean => {
      const cleaned = email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
        pushToast('Enter a valid email address', undefined, 'error');
        return false;
      }
      setNewsletterEmail(cleaned);
      pushToast('Subscribed to NEXORA', 'Early access invitations will arrive soon', 'accent');
      return true;
    },
    [pushToast],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      view,
      activeProductId,
      selectedCategory,
      onlyNewArrivals,
      searchQuery,
      sortBy,
      navigateHome,
      navigateShop,
      navigateProduct,
      setSelectedCategory,
      setOnlyNewArrivals,
      setSearchQuery,
      setSortBy,
      heroFinishId,
      setHeroFinishId,
      cart,
      cartCount,
      cartSubtotal,
      cartShipping,
      cartTax,
      cartTotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      guestProfile,
      saveGuestProfile,
      placeOrder,
      customReviews,
      addReview,
      newsletterEmail,
      subscribeNewsletter,
      cartOpen,
      setCartOpen,
      checkoutOpen,
      setCheckoutOpen,
      wishlistOpen,
      setWishlistOpen,
      accountOpen,
      setAccountOpen,
      searchOpen,
      setSearchOpen,
      infoModal,
      setInfoModal,
      toasts,
      pushToast,
      dismissToast,
      flyItems,
      cartPulseKey,
      registerCartTarget,
      triggerFlyToCart,
    }),
    [
      view,
      activeProductId,
      selectedCategory,
      onlyNewArrivals,
      searchQuery,
      sortBy,
      navigateHome,
      navigateShop,
      navigateProduct,
      heroFinishId,
      cart,
      cartCount,
      cartSubtotal,
      cartShipping,
      cartTax,
      cartTotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      guestProfile,
      saveGuestProfile,
      placeOrder,
      customReviews,
      addReview,
      newsletterEmail,
      subscribeNewsletter,
      cartOpen,
      checkoutOpen,
      wishlistOpen,
      accountOpen,
      searchOpen,
      infoModal,
      toasts,
      pushToast,
      dismissToast,
      flyItems,
      cartPulseKey,
      registerCartTarget,
      triggerFlyToCart,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
