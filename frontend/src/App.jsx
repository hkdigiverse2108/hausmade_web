import React, { useState, useEffect, useCallback, useRef } from 'react';
import { trackPurchaseOnce } from './utils/trackPurchase';
import AnnouncementBanner from './components/AnnouncementBanner';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductSelector, { PACK_OPTIONS } from './components/ProductSelector';
import ProductsPage from './components/ProductsPage';
import Ingredients from './components/Ingredients';
import Story from './components/Story';
import Reviews from './components/Reviews';
// Removed SubscribeSave import
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import InstagramFeed from './components/InstagramFeed';
import PoliciesModal from './components/PoliciesModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import LoginModal from './components/LoginModal';
import OrderHistoryModal from './components/OrderHistoryModal';
import ProfileModal from './components/ProfileModal';

import AdminPanel from './components/AdminPanel';
import ReviewModal from './components/ReviewModal';
import OrderTracking from './components/OrderTracking';
import { getUserProfile, getProducts, getSiteSettings, socialLogin, updateUserCart, verifyCashfreePayment } from './utils/api';


import SocialProofToast from './components/SocialProofToast';
import StickyMobileBar from './components/StickyMobileBar';
import { useAuth0 } from '@auth0/auth0-react';
import { Sparkles, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';



export default function App() {
  const { user: auth0User, isAuthenticated: isAuth0Authenticated, logout: auth0Logout, getIdTokenClaims } = useAuth0();
  const [localUser, setLocalUser] = useState(() => {
    const saved = localStorage.getItem('hausmade_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [localToken, setLocalToken] = useState(() => localStorage.getItem('hausmade_token'));
  const [auth0Token, setAuth0Token] = useState(null);
  
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeHash, setActiveHash] = useState(window.location.hash);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveHash(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const isTracking = window.location.hash.includes('#track') || window.location.search.includes('id=');
    if (window.location.pathname === '/' && !window.location.search.includes('preview=true') && !isTracking) {
      window.history.replaceState(null, '', '/products' + window.location.search + window.location.hash);
    }
  }, []);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPoliciesOpen, setIsPoliciesOpen] = useState(false);
  const [activePolicyTab, setActivePolicyTab] = useState('terms');
  const [isSettingsLoading, setIsSettingsLoading] = useState(true);

  const handleOpenPolicy = useCallback((tab) => {
    setActivePolicyTab(tab);
    setIsPoliciesOpen(true);
  }, []);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'profile';
  });
  const hasProfileParam = useRef(false);
  const wishlistItems = [];
  const [openCheckoutAfterLogin, setOpenCheckoutAfterLogin] = useState(false);
  const [notification, setNotification] = useState(null);
  const [products, setProducts] = useState(PACK_OPTIONS);
  const [currentView, setCurrentView] = useState(() => {
    if (window.location.pathname === '/admin') return 'admin';
    if (window.location.pathname === '/products') return 'products';
    if (window.location.pathname === '/' && !window.location.search.includes('preview=true')) {
      const isTracking = window.location.hash.includes('#track') || window.location.search.includes('id=');
      if (isTracking) return 'home';
      return 'products';
    }
    if (window.location.search.includes('preview=true')) {
      const hash = window.location.hash;
      if (hash === '#product_selector' || hash === '#products' || hash === '#subscription') {
        return 'products';
      }
    }
    return 'home';
  });
  const [showAdminView, setShowAdminView] = useState(() => {
    return window.location.pathname === '/admin';
  });
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewProduct, setReviewProduct] = useState(null);

  const handleOpenWriteReview = useCallback((product) => {
    setIsOrderHistoryOpen(false);
    setReviewProduct(product);
    setIsReviewOpen(true);
  }, []);


  const [siteSettings, setSiteSettings] = useState({
    announcement: {
      text: "",
      active: true,
      coupon_code: "",
      badge_text: ""
    },
    hero: {
      badge: "Hausmade™ Luxury Bath Element",
      title_normal_1: "Reveal your",
      title_italic: "artisanal beauty",
      title_normal_2: "with Kesar.",
      description: "Purely handmade cleansing bar infused with real saffron extract, camphor, and 100% coconut oil. Naturally removes sun tan, fades dark spots, and brightens your daily complexing glow."
    },
    story: {
      title: "From our kitchen counter to your daily sanctuary.",
      subtitle: "Our Heritage",
      paragraph1: "Hausmade began in the autumn of 2018 when our founder Elena could not find a commercial soap that didn’t leave her skin dry, itchy, and irritated by synthetic dyes and fake fragrances.",
      paragraph2: "We went back to ancient cold-process saponification roots: slowly combining raw organic butter, wildflower honey, and steam-distilled essential oils. Every single bar is poured by hand, cut with guitar wire, and cured for 6 full weeks to ensure a long-lasting, ultra-creamy bar."
    },
    contact: {
      email: "info@hausmade.in",
      phone: "+91 76000 81431",
      address: "305 Muktidham Society, Near Sitanagar Chowk, Surat - 395 010 (Guj.)"
    },
    login_modal: {
      image_url: '/botanical_soap.png',
      title: 'Botanical Simplicity.',
      description: 'Pure ingredients, hand-poured and slow-cured for 6 weeks. Access your VIP benefits, subscription discounts, and early releases.'
    }
  });

  const fetchProductsList = () => {
    getProducts()
      .then(data => {
        if (data && data.length > 0) {
          setProducts(data);
          const defaultPack = data.find(p => p.defaultSelected && p.active !== false);
          if (defaultPack) setSelectedPack(defaultPack.id);
        }
      })
      .catch(err => console.error("Error loading products:", err));
  };

  const fetchSiteSettings = () => {
    getSiteSettings()
      .then(data => {
        if (data && data.announcement) {
          setSiteSettings(data);
        }
      })
      .catch(err => console.error("Error loading site settings:", err))
      .finally(() => setIsSettingsLoading(false));
  };

  useEffect(() => {
    fetchProductsList();
    fetchSiteSettings();

    const handleStorageChange = () => {
      const isInsideIframe = window.self !== window.top;
      const isPreview = isInsideIframe && new URLSearchParams(window.location.search).get('preview') === 'true';
      if (isPreview) {
        const previewSettings = localStorage.getItem('hausmade_preview_settings');
        if (previewSettings) {
          try {
            setSiteSettings(JSON.parse(previewSettings));
          } catch (e) {
            console.error("Error parsing preview settings", e);
          }
        }
        const previewProducts = localStorage.getItem('hausmade_preview_products');
        if (previewProducts) {
          try {
            setProducts(JSON.parse(previewProducts));
          } catch (e) {
            console.error("Error parsing preview products", e);
          }
        }
      }
    };

    const handlePreviewMessage = (event) => {
      if (event.data) {
        if (event.data.type === 'update-preview-settings') {
          setSiteSettings(event.data.settings);
        }
        if (event.data.type === 'update-preview-products') {
          setProducts(event.data.products);
        }
        if (event.data.type === 'scroll-to-section') {
          let sectionId = event.data.section;
          if (sectionId === 'login_modal') {
            setIsLoginOpen(true);
            return;
          } else {
            setIsLoginOpen(false);
          }
          if (sectionId === 'product_selector' || sectionId === 'products' || sectionId === 'subscription') {
            setCurrentView('products');
            window.history.replaceState(null, '', '/products' + window.location.search);
          } else {
            setCurrentView('home');
            window.history.replaceState(null, '', '/' + window.location.search);
          }
          // Map admin panel setting tabs to DOM IDs
          const idMap = {
            'identity': 'header',
            'hero': 'hero',
            'product_selector': 'product-selector',
            'trust_badges': 'hero', // Usually in hero
            'story': 'story',
            'subscription': 'product-selector',
            'ingredients': 'ingredients',
            'difference': 'difference',
            'faqs': 'faqs',
            'instagram_feed': 'footer', // Next to footer
            'contact': 'footer',
            'policies': 'footer',
            'delhivery': 'footer'
          };
          const targetId = idMap[sectionId] || sectionId;
          setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 150);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('message', handlePreviewMessage);
    handleStorageChange();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('message', handlePreviewMessage);
    };
  }, []);

  useEffect(() => {
    const handleHashScroll = () => {
      let hash = window.location.hash;

      if (hash) {
        const id = hash.replace('#', '');
        if (id === 'login_modal') {
          setIsLoginOpen(true);
          return;
        }
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    window.addEventListener('hashchange', handleHashScroll);
    
    // Let the page render fully, then smoothly scroll down to the shop section
    const timerId = setTimeout(handleHashScroll, 800);

    const handlePopState = () => {
      setActiveHash(window.location.hash);
      const params = new URLSearchParams(window.location.search);
      setIsProfileOpen(params.get('view') === 'profile');
      
      const path = window.location.pathname;
      if (path === '/admin') {
        setCurrentView('admin');
        setShowAdminView(true);
      } else if (path === '/products') {
        setCurrentView('products');
        setShowAdminView(false);
      } else {
        setCurrentView('home');
        setShowAdminView(false);
      }
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      clearTimeout(timerId);
      window.removeEventListener('hashchange', handleHashScroll);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentView = params.get('view');
    if (isProfileOpen) {
      if (currentView !== 'profile') {
        params.set('view', 'profile');
        const newSearch = params.toString();
        window.history.replaceState(null, '', `${window.location.pathname}?${newSearch}${window.location.hash}`);
      }
    } else {
      if (currentView === 'profile' && !hasProfileParam.current) {
        params.delete('view');
        const newSearch = params.toString();
        window.history.replaceState(null, '', `${window.location.pathname}${newSearch ? '?' + newSearch : ''}${window.location.hash}`);
      }
    }
    // Set to false after first render run
    hasProfileParam.current = false;
  }, [isProfileOpen]);

  useEffect(() => {
    if (showAdminView && window.location.pathname !== '/admin') {
      window.history.replaceState(null, '', '/admin' + window.location.search + window.location.hash);
      if (currentView !== 'admin') setCurrentView('admin');
    } else if (!showAdminView && window.location.pathname === '/admin') {
      window.history.replaceState(null, '', '/' + window.location.search + window.location.hash);
      if (currentView !== 'home') setCurrentView('home');
    }
  }, [showAdminView, currentView]);

  const handleNavigate = useCallback((path, hash = '') => {
    setActiveHash(hash);
    if (path === '/admin') {
      setCurrentView('admin');
      setShowAdminView(true);
      window.history.pushState(null, '', '/admin' + window.location.search + hash);
    } else if (path === '/products') {
      setCurrentView('products');
      setShowAdminView(false);
      window.history.pushState(null, '', '/products' + window.location.search + hash);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentView('home');
      setShowAdminView(false);
      window.history.pushState(null, '', '/' + window.location.search + hash);
      if (hash) {
        setTimeout(() => {
          const el = document.getElementById(hash.replace('#', ''));
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);



  const showNotification = useCallback((message, type = 'success') => {
    let formattedMsg = message;
    if (typeof message === 'object' && message !== null) {
      if (typeof message.message === 'string') {
        formattedMsg = message.message;
      } else if (Array.isArray(message.detail)) {
        formattedMsg = message.detail.map(d => `${d.loc ? d.loc.filter(l => l !== 'body').join(' -> ') + ': ' : ''}${d.msg || JSON.stringify(d)}`).join('; ');
      } else if (typeof message.detail === 'string') {
        formattedMsg = message.detail;
      } else {
        formattedMsg = JSON.stringify(message);
      }
    }
    setNotification({ message: String(formattedMsg || 'Notification'), type });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const orderId = params.get('order_id');
    
    if (payment === 'verify' && orderId) {
      showNotification('Verifying your online payment...', 'info');
      params.delete('payment');
      params.delete('order_id');
      const newSearch = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${newSearch ? '?' + newSearch : ''}${window.location.hash}`);
      
      verifyCashfreePayment(orderId)
        .then(res => {
          if (res.payment_status === 'success') {
            showNotification(`Payment successful! Order ${orderId} confirmed.`, 'success');
            if (params.get('method') !== 'razorpay') {
              trackPurchaseOnce(orderId, {
                value: parseFloat(res.order_amount || res.grandTotal) || 0,
                currency: 'INR',
                content_type: 'product'
              });
            }
            setCartItems([]);
          } else {
            showNotification(`Payment verification failed. Status: ${res.order_status}`, 'error');
          }
        })
        .catch(err => {
          showNotification(err.message || 'Payment verification failed', 'error');
        });
    }
  }, [showNotification]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);



  useEffect(() => {
    if (isAuth0Authenticated && auth0User) {
      // When Auth0 authenticates, call socialLogin to merge accounts by email
      const syncAuth0User = async () => {
        try {
          const claims = await getIdTokenClaims();
          const idToken = claims?.__raw;
          if (idToken) {
            setAuth0Token(idToken);
            // Call social-login endpoint with verified Auth0 ID token to merge/create account
            const data = await socialLogin(idToken, 'google');
            // Store the unified JWT (not the Auth0 token)
            localStorage.setItem('hausmade_token', data.token);
            localStorage.setItem('hausmade_user', JSON.stringify(data.user));
            setLocalUser(data.user);
            setLocalToken(data.token);
          }
        } catch (err) {
          console.error('Error syncing Auth0 user:', err);
        }
      };
      syncAuth0User();
    } else if (!isAuth0Authenticated) {
      setAuth0Token(null);
    }
  }, [isAuth0Authenticated, auth0User]);

  const user = localUser || auth0User;
  const isAuthenticated = !!localUser || isAuth0Authenticated;
  const activeToken = localToken || auth0Token;

  useEffect(() => {
    if (window.location.pathname === '/admin') {
      if (isAuthenticated && user?.is_admin) {
        setShowAdminView(true);
      } else if (!isAuthenticated || !user?.is_admin) {
        setIsAdminLoginOpen(true);
      }
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (isAuthenticated) {
      const pending = localStorage.getItem('hausmade_pending_checkout');
      if (pending === 'true') {
        setIsProfileOpen(true);
        localStorage.removeItem('hausmade_pending_checkout');
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeToken && !isAuth0Authenticated) {
      getUserProfile(activeToken).then(data => {
        setLocalUser(data.user);
        localStorage.setItem('hausmade_user', JSON.stringify(data.user));
      }).catch(err => console.error('Error syncing profile:', err));
    }
  }, [activeToken, isAuth0Authenticated]);

  const cartInitializedRef = useRef(false);

  // Sync cart from user profile on initial load or login
  useEffect(() => {
    if (localUser) {
      if (!cartInitializedRef.current) {
        if (localUser.cart && localUser.cart.length > 0) {
          setCartItems(localUser.cart);
        }
        cartInitializedRef.current = true;
      }
    } else {
      // If not logged in, it's a guest cart, so it's initialized immediately
      cartInitializedRef.current = true;
    }
  }, [localUser]);

  // Sync cart changes back to DB
  useEffect(() => {
    if (activeToken && localUser && cartInitializedRef.current) {
      updateUserCart(cartItems, activeToken)
        .catch(err => console.error("Error syncing cart to database:", err));
    }
  }, [cartItems, activeToken, localUser]);

  const handleLogout = useCallback(() => {
    // Always clear local storage since we store unified tokens there
    localStorage.removeItem('hausmade_user');
    localStorage.removeItem('hausmade_token');
    setLocalUser(null);
    setLocalToken(null);
    setAuth0Token(null);
    setCartItems([]);
    cartInitializedRef.current = false;

    if (isAuth0Authenticated) {
      auth0Logout({ logoutParams: { returnTo: window.location.origin } });
    }
  }, [isAuth0Authenticated, auth0Logout]);

  // Listen for force-logout from failed API calls
  useEffect(() => {
    const onForceLogout = () => {
      handleLogout();
    };
    window.addEventListener('force-logout', onForceLogout);
    return () => window.removeEventListener('force-logout', onForceLogout);
  }, [handleLogout]);

  const handleOpenCheckout = () => {
    if (typeof window.fbq === 'function') {
      const checkoutValue = cartItems.reduce((sum, i) => sum + (parseFloat(i.totalPrice) || (parseFloat(i.packPrice || 0) * (i.quantity || 1))), 0);
      window.fbq('track', 'InitiateCheckout', {
        value: checkoutValue,
        currency: 'INR',
        content_type: 'product',
        num_items: cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0)
      });
    }
    setIsCheckoutOpen(true);
  };


  
  // Product state shared between selector and mobile bar
  const [selectedPack, setSelectedPack] = useState('single');
  const isSubscription = false;
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleAddToCart = (itemToAdd) => {
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'AddToCart', {
        content_name: String(itemToAdd.title || 'Hausmade Kesar Soap').replace(/\n/g, ' '),
        content_ids: [itemToAdd.packId].filter(Boolean),
        content_type: 'product',
        value: parseFloat(itemToAdd.totalPrice) || 0,
        currency: 'INR'
      });
    }
    setCartItems(prev => {
      const existingIdx = prev.findIndex(i => i.packId === itemToAdd.packId && i.isSubscription === itemToAdd.isSubscription);
      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + itemToAdd.quantity;
        const newTotal = (parseFloat(itemToAdd.packPrice) * newQty).toFixed(2);
        updated[existingIdx] = { ...updated[existingIdx], quantity: newQty, totalPrice: newTotal };
        return updated;
      }
      return [...prev, itemToAdd];
    });
    setIsCartOpen(true);
  };

  const handleBuyNow = (itemToAdd) => {
    setCartItems(prev => {
      const existingIdx = prev.findIndex(i => i.packId === itemToAdd.packId && i.isSubscription === itemToAdd.isSubscription);
      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + itemToAdd.quantity;
        const newTotal = (parseFloat(itemToAdd.packPrice) * newQty).toFixed(2);
        updated[existingIdx] = { ...updated[existingIdx], quantity: newQty, totalPrice: newTotal };
        return updated;
      }
      return [...prev, itemToAdd];
    });
    handleOpenCheckout();
  };

  const handleAddToWishlist = () => {};
  const handleRemoveFromWishlist = () => {};

  const handleUpdateQuantity = (index, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(index);
      return;
    }
    setCartItems(prev => {
      const updated = [...prev];
      const item = updated[index];
      const newTotal = (parseFloat(item.packPrice) * newQty).toFixed(2);
      updated[index] = { ...item, quantity: newQty, totalPrice: newTotal };
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  const activeProducts = products.filter(p => p.active !== false);
  const currentPack = activeProducts.find(p => p.id === selectedPack) || activeProducts[2] || activeProducts[0] || PACK_OPTIONS[0];
  const currentPrice = currentPack.basePrice.toFixed(2);

  const scrollToSelector = () => {
    const el = document.getElementById('product-selector');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleViewStorefront = useCallback(() => {
    setShowAdminView(false);
    fetchProductsList();
  }, []);

  const isAdminView = user?.is_admin && showAdminView;

  if (isSettingsLoading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#3A2E26]/20 border-t-[#3A2E26] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      {/* Notification Toast — shared between admin and storefront */}
      {notification && (
        <div className="fixed top-6 right-4 z-[9999] bg-[#FDFBF7]/95 backdrop-blur-md p-4 rounded-2xl border border-[#3A2E26]/10 shadow-2xl max-w-xs flex items-center gap-3 animate-slideLeft text-[#3A2E26]">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            notification.type === 'success' ? 'bg-[#7A8B6F]/10 text-[#7A8B6F]' : 'bg-[#C97C5D]/10 text-[#C97C5D]'
          }`}>
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div className="flex-1 text-xs font-bold leading-tight text-left">
            {notification.message}
          </div>
          <button onClick={() => setNotification(null)} className="text-[#3A2E26]/40 hover:text-[#3A2E26] cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Admin Panel — kept mounted when admin, visibility toggled */}
      {user?.is_admin && (
        <div style={{ display: isAdminView ? 'block' : 'none' }}>
          <AdminPanel 
            token={activeToken} 
            onLogout={handleLogout} 
            showNotification={showNotification} 
            onViewStorefront={handleViewStorefront}
            settings={siteSettings}
            onUpdateSettings={fetchSiteSettings}
          />
        </div>
      )}

      {!isAdminView && !isProfileOpen && (() => {
        const isPreviewMode = window.location.search.includes('preview=true');
        const getSectionClass = (sectionId) => isPreviewMode 
          ? `cursor-pointer transition-all duration-300 hover:outline hover:outline-2 hover:outline-dashed hover:outline-amber-500/50 hover:bg-amber-500/[0.01] relative after:absolute after:top-2 after:right-2 after:bg-amber-500 after:text-white after:text-[8px] after:font-bold after:px-1.5 after:py-0.5 after:rounded-md after:content-['Click_to_Edit'] after:opacity-0 hover:after:opacity-100 after:transition-opacity after:z-[99] after:pointer-events-none` 
          : "";
          
        const handleSectionClick = (section) => {
          if (isPreviewMode) {
            window.parent.postMessage({ type: 'focus-section', section }, '*');
          }
        };

        const shouldShowSection = (sectionId) => {
          if (!isPreviewMode || !activeHash || activeHash === '#' || activeHash === '') return true;
          if (sectionId === 'identity') return activeHash === '#identity';
          if (sectionId === 'hero') return activeHash === '#hero' || activeHash === '#trust_badges';
          if (sectionId === 'subscription') return activeHash === '#subscription';
          if (sectionId === 'ingredients') return activeHash === '#ingredients' || activeHash === '#difference';
          if (sectionId === 'story') return activeHash === '#story';
          if (sectionId === 'faqs') return activeHash === '#faqs';
          if (sectionId === 'contact') return activeHash === '#contact' || activeHash === '#social_links' || activeHash === '#policies' || activeHash === '#delhivery' || activeHash === '#instagram_feed';
          if (sectionId === 'products') return activeHash === '#products' || activeHash === '#product_selector';
          if (sectionId === 'reviews') return activeHash === '#reviews' || activeHash === '#reviews_header';
          return false;
        };

        return (
          <div className="min-h-screen flex flex-col selection:bg-[#7A8B6F] selection:text-white">
            {shouldShowSection('identity') && (
              <>
                <div id="identity" className={getSectionClass('identity')} onClick={() => handleSectionClick('identity')}>
                  <AnnouncementBanner settings={siteSettings.announcement} />
                </div>
                <Header
                  cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                  onOpenCart={() => setIsCartOpen(true)}
                  wishlistCount={0}
                  user={user}
                  isAuthenticated={isAuthenticated}
                  onLogout={handleLogout}
                  onOpenLogin={() => setIsLoginOpen(true)}
                  onOpenOrderHistory={() => setIsOrderHistoryOpen(true)}
                  onOpenProfile={() => setIsProfileOpen(true)}
                  settings={siteSettings}
                  onNavigate={handleNavigate}
                  currentView={currentView}
                  activeHash={activeHash}
                />
              </>
            )}

            <main className="flex-1">
              {currentView === 'products' ? (
                <ProductsPage
                  products={products}
                  selectedPack={selectedPack}
                  setSelectedPack={setSelectedPack}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                  quantity={quantity}
                  setQuantity={setQuantity}
                  activeImageIndex={activeImageIndex}
                  setActiveImageIndex={setActiveImageIndex}
                  settings={siteSettings}
                  onNavigate={handleNavigate}
                />
              ) : activeHash.includes('#track') || window.location.pathname.includes('/track') || (window.location.search.includes('id=') && !window.location.search.includes('cf_id')) ? (
                <OrderTracking />
              ) : (
                <>
                  <Helmet>
                    {/* Primary SEO Tags */}
                    <title>Handmade Natural Soaps & Skincare Products | Hausmade</title>
                    <meta name="description" content="Explore Hausmade's collection of handcrafted natural soaps and skincare products, made with carefully selected ingredients for a gentle and refreshing everyday experience." />
                    <meta name="robots" content="index, follow, max-image-preview:large" />
                    <link rel="canonical" href="https://hausmade.in/" />

                    {/* Open Graph Tags */}
                    <meta property="og:type" content="website" />
                    <meta property="og:title" content="Handmade Natural Soaps & Skincare Products | Hausmade" />
                    <meta property="og:description" content="Explore Hausmade's collection of handcrafted natural soaps and skincare products, made with carefully selected ingredients for a gentle and refreshing everyday experience." />
                    <meta property="og:url" content="https://hausmade.in/" />
                    <meta property="og:site_name" content="Hausmade" />
                    <meta property="og:image" content="https://hausmade.in/SEO_Image.jpeg" />
                    <meta property="og:image:alt" content="Hausmade Handmade Natural Soaps and Skincare Products" />
                    <meta property="og:locale" content="en_IN" />

                    {/* Twitter / X Tags */}
                    <meta name="twitter:card" content="summary_large_image" />
                    <meta name="twitter:title" content="Handmade Natural Soaps & Skincare Products | Hausmade" />
                    <meta name="twitter:description" content="Explore Hausmade's collection of handcrafted natural soaps and skincare products, made with carefully selected ingredients for a gentle and refreshing everyday experience." />
                    <meta name="twitter:image" content="https://hausmade.in/SEO_Image.jpeg" />
                  </Helmet>
                  {shouldShowSection('hero') && (
                    <div id="hero" className={getSectionClass('hero')} onClick={() => handleSectionClick('hero')}>
                      <Hero settings={{ ...siteSettings.hero, trust_badges: siteSettings.trust_badges, social_links: siteSettings.social_links, contact: siteSettings.contact }} onNavigate={handleNavigate} />
                    </div>
                  )}
                  {shouldShowSection('ingredients') && siteSettings.ingredients_active !== false && (
                    <div id="ingredients" className={getSectionClass('ingredients')} onClick={() => handleSectionClick('ingredients')}>
                      <Ingredients settings={siteSettings} />
                    </div>
                  )}
                  {shouldShowSection('story') && (
                    <div id="story" className={getSectionClass('story')} onClick={() => handleSectionClick('story')}>
                      <Story settings={siteSettings.story} />
                    </div>
                  )}
                  {shouldShowSection('reviews') && (
                    <div id="reviews" className={getSectionClass('reviews')} onClick={() => handleSectionClick('reviews')}>
                      <Reviews settings={siteSettings} />
                    </div>
                  )}
                  {shouldShowSection('faqs') && (
                    <div id="faqs" className={getSectionClass('faqs')} onClick={() => handleSectionClick('faqs')}>
                      <FAQ settings={siteSettings} />
                    </div>
                  )}
                  {shouldShowSection('instagram_feed') && (
                    <div id="instagram_feed" className={getSectionClass('instagram_feed')} onClick={() => handleSectionClick('instagram_feed')}>
                      <InstagramFeed settings={siteSettings} />
                    </div>
                  )}
                </>
              )}
            </main>

            {shouldShowSection('contact') && (
              <div id="contact" className={getSectionClass('contact')} onClick={() => handleSectionClick('contact')}>
                <Footer settings={siteSettings} onOpenPolicy={handleOpenPolicy} onNavigate={handleNavigate} />
              </div>
            )}

            {/* Global Sticky Floating WhatsApp Button (Desktop + Mobile) */}
            {(() => {
              let num = (siteSettings?.social_links?.whatsapp || "917600081431").replace(/[^0-9]/g, '');
              if (!num) return null;
              if (num.length === 10) num = '91' + num;
              const message = "Hi, I'm interested in Hausmade Kesar Soap. Could you please help me with the product details and benefits?";
              const waUrl = `https://api.whatsapp.com/send/?phone=${num}&text=${encodeURIComponent(message)}&type=phone_number&app_absent=0`;
              return (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  className="fixed bottom-20 right-4 sm:bottom-7 sm:right-7 z-[95] flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-[0_8px_28px_rgba(37,211,102,0.45)] hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer"
                >
                  <svg className="w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                  </svg>
                </a>
              );
            })()}
          </div>
        );
      })()}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        settings={siteSettings}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onOpenCheckout={handleOpenCheckout}
        onStartShopping={() => {
          setIsCartOpen(false);
          setIsProfileOpen(false);
          setIsOrderHistoryOpen(false);

          // Remove query params like ?view=profile
          window.history.pushState({}, '', window.location.pathname + (window.location.hash || '#products'));
          setTimeout(() => {
            const el = document.getElementById('products');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }, 250);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        onOrderComplete={() => setCartItems([])}
        token={activeToken}
        user={user}
        settings={siteSettings}
      />

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        showNotification={showNotification}
        settings={siteSettings}
        onLoginSuccess={(userData) => {
          setLocalUser(userData);
          setLocalToken(localStorage.getItem('hausmade_token'));
          setIsProfileOpen(true);
          setOpenCheckoutAfterLogin(false);
          localStorage.removeItem('hausmade_pending_checkout');
        }}
      />

      <LoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => {
          setIsAdminLoginOpen(false);
          if (window.location.pathname === '/admin' && !user?.is_admin) {
            window.history.replaceState(null, '', '/' + window.location.search + window.location.hash);
          }
        }}
        showNotification={showNotification}
        isAdminOnly={true}
        settings={siteSettings}
        onLoginSuccess={(userData) => {
          setLocalUser(userData);
          setLocalToken(localStorage.getItem('hausmade_token'));
          setShowAdminView(true);
        }}
      />

      <OrderHistoryModal
        isOpen={isOrderHistoryOpen}
        onClose={() => setIsOrderHistoryOpen(false)}
        token={activeToken}
        onWriteReview={handleOpenWriteReview}
      />

      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        product={reviewProduct}
        token={activeToken}
        showNotification={showNotification}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => {
          setIsProfileOpen(false);
          window.history.pushState({}, '', window.location.pathname + window.location.hash);
        }}
        user={user}
        token={activeToken}
        onProfileUpdate={(updatedUser) => {
          setLocalUser(updatedUser);
        }}
        showNotification={showNotification}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onLogout={handleLogout}
      />

      <PoliciesModal
        isOpen={isPoliciesOpen}
        onClose={() => setIsPoliciesOpen(false)}
        defaultTab={activePolicyTab}
        settings={siteSettings}
      />



      <SocialProofToast />


      <StickyMobileBar
        packTitle={currentPack.title}
        price={currentPrice}
        mrp={currentPack.mrp}
        onAddToCart={() => {
          handleAddToCart({
            packId: currentPack.id,
            title: currentPack.title,
            count: currentPack.count,
            isSubscription: false,
            frequency: null,
            unitPrice: (currentPack.basePrice / currentPack.count).toFixed(2),
            packPrice: currentPrice,
            quantity: 1,
            totalPrice: currentPrice,
            image: currentPack.image
          });
        }}
        onScrollToSelector={scrollToSelector}
      />
    </>
  );
}
