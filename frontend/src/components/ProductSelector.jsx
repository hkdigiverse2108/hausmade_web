import React, { useState } from 'react';
import { Star, Check, Plus, Minus, ShieldCheck, Truck, RotateCcw, Sparkles, RefreshCw, Heart, Gift, ChevronLeft, ChevronRight } from 'lucide-react';

export const PACK_OPTIONS = [
  {
    id: 'pack-3',
    title: 'COMBO\nOF 3\nSOAP',
    count: 3,
    basePrice: 799.00, // ~11% off
    savingsBadge: 'Buy 3 Get 1 Free',
    offerBadge: 'Buy 3 Get 1 Free',
    offerText: 'Buy 3 Get 1 Free (4 Soaps Total)',
    popular: true,
    bestValue: false,
    image: '/images/pack-3.png'
  },
  {
    id: 'single',
    title: '1 SOAP BAR',
    count: 1,
    basePrice: 299.00,
    savingsBadge: 'Free 25g Soap',
    offerBadge: 'Free 25g Soap',
    offerText: 'Includes Free 25g Soap Bar',
    popular: false,
    bestValue: false,
    image: '/images/pack-single.png'
  },
  {
    id: 'pack-5',
    title: 'COMBO\nOF 5\nSOAP',
    count: 5,
    basePrice: 1249.00, // ~16% off
    savingsBadge: 'Save 16%',
    offerBadge: 'Save 16%',
    offerText: 'Combo of 5 Soap (Save 16%)',
    popular: false,
    bestValue: true,
    image: '/images/pack-5.png'
  }
];

export const formatTitle = (title) => {
  if (!title) return '';
  let clean = String(title).replace(/\\n/g, '\n');

  if (/combo\s*of\s*(\d+)/i.test(clean)) {
    const match = clean.match(/combo\s*of\s*(\d+)\s*(.*)/i);
    if (match) {
      const count = match[1];
      let rest = match[2].trim();
      if (!rest || rest.toUpperCase() === 'SOAP') rest = 'SOAP';
      return `COMBO\nOF ${count}\n${rest}`;
    }
  }

  if (/pack\s*of\s*(\d+)/i.test(clean)) {
    const match = clean.match(/pack\s*of\s*(\d+)\s*(.*)/i);
    if (match) {
      const count = match[1];
      let rest = match[2].trim();
      if (!rest || rest.toUpperCase() === 'SOAP') rest = 'SOAP';
      return `COMBO\nOF ${count}\n${rest}`;
    }
  }

  if (clean.toLowerCase().includes('single') || clean.toLowerCase().includes('1 soap')) {
    return 'SINGLE\nSOAP';
  }

  return clean;
};

export default function ProductSelector({ products = [], onAddToCart, onBuyNow, selectedPack, setSelectedPack, quantity, setQuantity, activeImageIndex, setActiveImageIndex, settings, onNavigate }) {
  const [isMainHovered, setIsMainHovered] = useState(false);
  const touchStartX = React.useRef(null);
  const isSubscription = false;

  const rawItems = (products && products.length > 0 ? products : PACK_OPTIONS).filter(p => p.active !== false);
  
  // Guarantee exact preferred sequence: COMBO OF 3 (Left) -> SINGLE SOAP (Middle) -> COMBO OF 5 (Right)
  const preferredOrder = ['pack-3', 'single', 'pack-5'];
  const items = [...rawItems].sort((a, b) => {
    const indexA = preferredOrder.indexOf(a.id);
    const indexB = preferredOrder.indexOf(b.id);
    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;
    return 0;
  });

  const pack = items.find(p => p.id === selectedPack) || items.find(p => p.id === 'single') || items[0];

  const headerSettings = settings?.product_selector_header || {
    badge: "Choose Your Ritual",
    title: "Select Your Handmade Batch",
    product_badge: "LUXURY BATH ELEMENT",
    product_title: "Hausmade™ Kesar Soap",
    weight_badge: "75g Bar",
    rating_text: "4.9 ★ · 480+ Happy Glow Reviews",
    product_description: "A purely handmade cleansing bar infused with real saffron extract, camphor, and 100% coconut oil. Helps remove sun tanning, fade dark spots, and deeply nourish skin for natural daily glow care. Suitable for all skins."
  };

  const handleRatingClick = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('/', '#reviews');
    } else {
      window.location.href = '/#reviews';
    }
  };

  const customImages = (settings?.product_selector_images && settings.product_selector_images.length > 0)
    ? settings.product_selector_images
    : [
        { src: '/images/soap-hero.png', alt: 'Hausmade Kesar Soap Single Box' },
        { src: '/images/founder-workshop.png', alt: 'Artisan Workshop Studio' }
      ];

  const images = [
    { src: pack.image, alt: `${pack.title} Hausmade Kesar Soap Packaging` },
    ...customImages
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [images.length, activeImageIndex, setActiveImageIndex]);

  const handlePrevImage = (e) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = (e) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNextImage();
      else handlePrevImage();
    }
    touchStartX.current = null;
  };

  const singleSoap = items.find(i => i.id === 'single') || { basePrice: 299.0 };
  const finalPricePerPack = pack.basePrice.toFixed(2);
  const unitPrice = (pack.basePrice / pack.count).toFixed(2);
  const totalPrice = (pack.basePrice * quantity).toFixed(2);
  const packMrp = parseFloat(pack.mrp) || (pack.id === 'single' ? 349 : 0);
  const packHasDiscount = packMrp > pack.basePrice;
  const packDiscountPct = packHasDiscount ? Math.round((1 - pack.basePrice / packMrp) * 100) : 0;

  const estDeliveryDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  })();
  
  const isPackOutOfStock = pack.stock !== undefined && pack.stock <= 0;
  const isPackLowStock = pack.stock !== undefined && pack.stock > 0 && pack.stock <= 5;

  const getOfferText = (p) => {
    if (p.id === 'pack-3') return 'Buy 3 Get 1 Free (4 Soaps Total)';
    if (p.id === 'single') return 'Includes Free 25g Soap Bar';
    if (p.id === 'pack-5') return 'Best Value (Save 16%)';
    return p.offerText || p.offerBadge || p.savingsBadge || '';
  };

  const handleAdd = () => {
    onAddToCart({
      packId: pack.id,
      title: pack.title,
      count: pack.count,
      isSubscription: false,
      frequency: null,
      unitPrice,
      packPrice: finalPricePerPack,
      quantity,
      totalPrice,
      image: images[0].src,
      offerText: getOfferText(pack)
    });
  };

  const handleBuy = () => {
    onBuyNow({
      packId: pack.id,
      title: pack.title,
      count: pack.count,
      isSubscription: false,
      frequency: null,
      unitPrice,
      packPrice: finalPricePerPack,
      quantity,
      totalPrice,
      image: images[0].src,
      offerText: getOfferText(pack)
    });
  };

  return (
    <section id="product-selector" className="pt-2 pb-6 lg:pt-4 lg:pb-12 bg-transparent scroll-mt-20 overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-12">
        
        <div className="text-center max-w-3xl mx-auto mb-6 lg:mb-10 pt-4 sm:pt-8 lg:pt-10">
          <span className="text-[#C97C5D] font-bold text-[10px] sm:text-xs uppercase tracking-widest">{headerSettings.badge || "CHOOSE YOUR RITUAL"}</span>
          <h1 className="font-serif-brand text-xl sm:text-4xl lg:text-5xl font-normal text-[#3A2E26] mt-0.5 sm:mt-2">
            {headerSettings.title || "Select Your Artisanal Cleansing Ritual"}
          </h1>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-start lg:gap-0 mt-2 lg:mt-4 relative max-w-[1300px] mx-auto lg:translate-x-10">
          
          {/* Left Side: Product Gallery */}
          <div className="w-full lg:w-7/12 relative">
            <div 
              className="group relative overflow-hidden bg-transparent rounded-sm aspect-square sm:aspect-[4/3] w-full"
              onMouseEnter={() => setIsMainHovered(true)}
              onMouseLeave={() => setIsMainHovered(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={images[activeImageIndex]?.src || pack.image}
                alt={images[activeImageIndex]?.alt || pack.title}
                className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out hover:scale-105"
              />

              {/* Prev/Next Scroll Controls (animate in smoothly on hover) */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm text-[#3A2E26] shadow-md flex items-center justify-center border border-[#3A2E26]/10 z-10 cursor-pointer opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 focus:outline-none active:scale-95 transition-all duration-300 ease-out"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm text-[#3A2E26] shadow-md flex items-center justify-center border border-[#3A2E26]/10 z-10 cursor-pointer opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 focus:outline-none active:scale-95 transition-all duration-300 ease-out"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails (Desktop / Tablet only; hidden on mobile) */}
            <div className="hidden md:grid grid-cols-3 gap-2 mt-2 lg:mt-4 lg:pr-28">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative overflow-hidden aspect-square sm:aspect-[4/3] rounded-sm transition-all duration-300 border border-[#3A2E26]/10 shadow-sm ${
                    activeImageIndex === idx 
                      ? 'opacity-100 ring-1 ring-[#3A2E26] ring-offset-1 ring-offset-[#F5F1E8]' 
                      : 'opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Side: Configuration & Add to Cart */}
          <div className={`w-full lg:w-5/12 z-20 relative mt-3 lg:-ml-24 lg:mt-16 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isMainHovered ? 'lg:translate-x-24' : ''}`}>
            <div className="bg-[#FDFBF7] p-4 sm:p-7 lg:p-8 border border-[#3A2E26]/10 shadow-[0_20px_50px_rgba(58,46,38,0.06)] rounded-xl sm:rounded-2xl">
            
              <div className="flex flex-col space-y-0">
                {/* 1. Header Badges & Title */}
                <div>
                  <div className="flex items-center justify-between border-y border-[#3A2E26]/10 py-3 mb-5">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#C97C5D] font-bold">
                      {headerSettings.product_badge || "Luxury Bath Element"}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#C97C5D] font-bold">
                      {headerSettings.weight_badge || "75g Bar"}
                    </span>
                  </div>
                  <h1 className="font-serif-brand text-3xl sm:text-[2.5rem] font-normal text-[#3A2E26] leading-tight mb-3">
                    {headerSettings.product_title || "Hausmade™ Kesar Soap"}
                  </h1>

                  {/* Rating */}
                  <div className="flex items-center gap-3">
                    <a
                      href="/#reviews"
                      onClick={handleRatingClick}
                      className="flex items-center gap-2 text-[#C97C5D] hover:opacity-80 transition-opacity cursor-pointer group"
                    >
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current text-[#C97C5D]" />
                        ))}
                      </div>
                      <span className="text-sm text-[#3A2E26]/80 group-hover:underline">
                        {headerSettings.rating_text || "4.9 ★ · 480+ Happy Glow Reviews"}
                      </span>
                    </a>
                  </div>
                </div>

                {/* 2. Live Price Banner (Moved above bundle selector) */}
                <div className="mt-4 p-3 bg-[#F9F7F3] border border-[#3A2E26]/10 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-[#3A2E26]/50 font-bold block mb-0.5">
                      Selected Price
                    </span>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-serif-brand text-xl sm:text-2xl font-bold text-[#3A2E26]">
                        ₹{pack.basePrice.toFixed(2)}
                      </span>
                      {packHasDiscount && (
                        <>
                          <span className="text-base sm:text-lg text-[#3A2E26]/75 line-through font-semibold">
                            ₹{packMrp.toFixed(2)}
                          </span>
                          <span className="text-[10px] sm:text-[11px] font-black text-white bg-[#C97C5D] px-1.5 py-0.5 rounded">
                            {packDiscountPct}% OFF
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#3A2E26] font-bold block">
                      {formatTitle(pack.title).replace(/\n/g, ' ')}
                    </span>
                    {pack.id === 'pack-3' && (
                      <span className="text-[10px] sm:text-[11px] text-[#C97C5D] font-bold block mt-0.5">
                        Buy 3 Get 1 Free (4 Soaps Total)
                      </span>
                    )}
                    {pack.id === 'single' && (
                      <span className="text-[10px] sm:text-[11px] text-[#5E7053] font-bold block mt-0.5">
                        + Free 25g Soap Bar
                      </span>
                    )}
                    {pack.id === 'pack-5' && (
                      <span className="text-[10px] sm:text-[11px] text-[#7A8B6F] font-bold block mt-0.5">
                        Save 16% (5 Soaps Total)
                      </span>
                    )}
                  </div>
                </div>

                {/* 3. Bundle Selector */}
                <div className="pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] sm:text-[12px] uppercase tracking-[0.15em] font-bold text-[#3A2E26] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#C97C5D]" />
                      Select Bundle & Save
                    </span>
                  </div>

                  {/* Clean & Simple 3-Column Grid */}
                  <div className={`grid ${items.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 min-[375px]:gap-2 sm:gap-3 pt-1`}>
                    {items.map((item) => {
                      const isSelected = item.id === pack.id;
                      const pricePerBar = (item.basePrice / (item.id === 'pack-3' ? 4 : item.count)).toFixed(0);
                      const itemMrp = parseFloat(item.mrp) || (item.id === 'single' ? 349 : 0);
                      const itemHasDiscount = itemMrp > item.basePrice;
                      const themeColor = item.id === 'pack-5' ? '#7A8B6F' : '#C97C5D';

                      let badgeText = null;
                      if (item.id === 'pack-3') badgeText = "Most Popular";
                      if (item.id === 'pack-5') badgeText = "Best Value";

                      let offerHighlight = null;
                      if (item.id === 'pack-3') offerHighlight = { text: "BUY 3 GET 1 FREE", bg: "bg-gradient-to-r from-[#D94E28] to-[#B83B1D]", shadow: "shadow-[0_3px_12px_rgba(217,78,40,0.4)]" };
                      if (item.id === 'single') offerHighlight = { text: "+ FREE 25g SOAP", bg: "bg-gradient-to-r from-[#5E7053] to-[#7A8B6F]", shadow: "shadow-[0_3px_12px_rgba(94,112,83,0.4)]" };
                      if (item.id === 'pack-5') offerHighlight = { text: "SAVE 16% EXTRA", bg: "bg-gradient-to-r from-[#7A8B6F] to-[#65765A]", shadow: "shadow-[0_3px_10px_rgba(122,139,111,0.3)]" };

                      const formattedTitle = formatTitle(item.title);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPack && setSelectedPack(item.id)}
                          className={`relative pt-3.5 pb-2 px-1.5 min-[375px]:px-2 sm:p-3 rounded-xl transition-all duration-300 cursor-pointer text-left flex flex-col justify-between border ${
                            isSelected
                              ? 'bg-[#FFFDF9] shadow-md border-2 scale-[1.01] ring-2 ring-offset-1 ring-[#C97C5D]/30'
                              : 'bg-white border-[#3A2E26]/20 text-[#3A2E26] hover:border-[#C97C5D]/60 hover:shadow-xs'
                          }`}
                          style={isSelected ? { borderColor: themeColor } : {}}
                        >
                          {/* Top Badge */}
                          {badgeText && (
                            <span 
                              className={`absolute -top-2.5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-1.5 whitespace-nowrap text-[6.5px] min-[375px]:text-[7.5px] sm:text-[9.5px] font-black text-white px-1.5 sm:px-2.5 py-0.5 rounded-full shadow-xs uppercase tracking-wider z-10 ${
                                item.id === 'pack-5' ? 'bg-[#7A8B6F]' : 'bg-[#C97C5D]'
                              }`}
                            >
                              {badgeText}
                            </span>
                          )}

                          <div>
                            {/* Checkmark + Title */}
                            <div className="flex items-start gap-1 sm:gap-1.5 min-w-0">
                              <div 
                                className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 rounded-full border flex items-center justify-center shrink-0 transition-all"
                                style={isSelected ? { borderColor: themeColor, backgroundColor: themeColor } : { borderColor: 'rgba(58,46,38,0.3)', backgroundColor: 'transparent' }}
                              >
                                {isSelected && <Check className="w-2 sm:w-2.5 h-2 sm:h-2.5 text-white stroke-[3]" />}
                              </div>
                              <span className="block text-[9.5px] min-[375px]:text-[10.5px] sm:text-[12.5px] font-extrabold text-[#3A2E26] uppercase tracking-tight whitespace-pre-line leading-tight sm:leading-snug">
                                {formattedTitle}
                              </span>
                            </div>

                            {/* HIGH VISIBILITY OFFER BADGE - NO TEXT CLIPPING */}
                            {offerHighlight && (
                              <div className="mt-2 sm:mt-2.5">
                                <div className={`w-full py-1 sm:py-1.5 px-1 rounded-md sm:rounded-lg ${offerHighlight.bg} text-white text-center ${offerHighlight.shadow} flex items-center justify-center`}>
                                  <span className="text-[7.5px] min-[375px]:text-[8.5px] sm:text-[11px] font-black tracking-tight leading-tight uppercase break-words drop-shadow-2xs">
                                    {offerHighlight.text}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Price & Unit Price */}
                          <div className="mt-2 sm:mt-2.5 pt-1.5 border-t border-[#3A2E26]/10 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-1">
                            <span className="flex items-baseline gap-1 flex-wrap">
                              <span className="font-serif-brand font-bold text-[12px] min-[375px]:text-[13px] sm:text-[16px] text-[#3A2E26]">
                                ₹{item.basePrice.toFixed(0)}
                              </span>
                              {itemHasDiscount && (
                                <span className="text-[9.5px] min-[375px]:text-[10.5px] sm:text-[13px] text-[#3A2E26]/75 line-through font-semibold">
                                  ₹{itemMrp.toFixed(0)}
                                </span>
                              )}
                            </span>
                            <span className="text-[8px] sm:text-[10px] text-[#3A2E26]/70 font-medium">
                              ₹{pricePerBar}/bar
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Action Row (Stepper + 50/50 Add to Cart & Buy Now) */}
                <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                  {/* Stepper */}
                  <div className="flex items-center justify-between border border-[#3A2E26]/20 bg-white rounded-md p-1 w-full sm:w-[96px] h-[46px] sm:h-[50px] shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 flex items-center justify-center text-[#3A2E26]/70 hover:text-[#3A2E26] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[13px] text-[#3A2E26] select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-[#3A2E26]/70 hover:text-[#3A2E26] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* 50% Add to Cart / 50% Buy Now */}
                  <div className="flex-1 grid grid-cols-2 gap-2 h-[50px]">
                    <button
                      type="button"
                      onClick={handleAdd}
                      disabled={isPackOutOfStock}
                      className="bg-[#C97C5D] hover:bg-[#B76F53] rounded-md text-white text-[11px] sm:text-[12px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                      {isPackOutOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
                    </button>
                    <button
                      type="button"
                      onClick={handleBuy}
                      disabled={isPackOutOfStock}
                      className="bg-[#3A2E26] hover:bg-black rounded-md text-white text-[11px] sm:text-[12px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <span>{isPackOutOfStock ? 'UNAVAILABLE' : 'BUY NOW'}</span>
                    </button>
                  </div>
                </div>

                {/* Estimated Delivery Line (~6 Days) */}
                <div className="mt-3 px-3 py-2 bg-[#7A8B6F]/10 border border-[#7A8B6F]/25 rounded-lg flex items-center gap-2 text-[11px] sm:text-xs text-[#3A2E26]">
                  <Truck className="w-4 h-4 text-[#7A8B6F] shrink-0" />
                  <span>
                    <strong>Estimated Delivery:</strong> Dispatches within 24 hrs • Delivers by <strong className="text-[#5E7053]">{estDeliveryDate}</strong> (Approx. 6 Days)
                  </span>
                </div>

                {/* Product Details (Moved below Add to Cart & Buy Now) */}
                <div className="mt-5 border-t border-[#3A2E26]/10 pt-4">
                  <p className="text-[#3A2E26]/80 text-[13px] sm:text-[14px] leading-relaxed">
                    {headerSettings.product_description || "A purely handmade cleansing bar infused with real Kesar (Saffron) extract, camphor, and 100% coconut oil. Helps remove sun tanning, reduce the appearance of dark spots, and deeply nourish the skin for a natural, healthy-looking glow. Suitable for all skin types."}
                  </p>
                </div>

                {/* 5. Trust Badges */}
                <div className="mt-5 grid grid-cols-4 gap-1 text-[9px] leading-tight text-[#3A2E26]/70 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#C97C5D]" strokeWidth={1.5} />
                    <span>Free Shipping</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#C97C5D]" strokeWidth={1.5} />
                    <span>Secure<br/>Payment</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <svg className="w-4 h-4 text-[#C97C5D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
                    <span>100% Authentic<br/>& Handmade</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Heart className="w-4 h-4 text-[#C97C5D]" strokeWidth={1.5} />
                    <span>Loved by<br/>Happy Customers</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
