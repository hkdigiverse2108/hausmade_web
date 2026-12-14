import React, { useRef, useState, useEffect } from 'react';
import { Play, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';

const WATCH_AND_BUY_REELS = [
  {
    id: 'DdwGTq_NXl2',
    url: 'https://www.instagram.com/reel/DdwGTq_NXl2/',
    title: 'Hausmade Kesar Soap Ritual',
  },
  {
    id: 'DdTwU8wsmFT',
    url: 'https://www.instagram.com/reel/DdTwU8wsmFT/',
    title: 'Natural Saffron & Coconut Glow',
  },
  {
    id: 'DcViOplNu7x',
    url: 'https://www.instagram.com/reel/DcViOplNu7x/',
    title: 'Handcrafted Small Batch Care',
  },
  {
    id: 'De4OyvCEwYc',
    url: 'https://www.instagram.com/reel/De4OyvCEwYc/',
    title: 'Daily Tan & Dark Spot Care',
  },
  {
    id: 'De1t5SctvI6',
    url: 'https://www.instagram.com/reel/De1t5SctvI6/',
    title: 'Real Customer Experience',
  },
];

export default function WatchAndBuy({ onBuyClick }) {
  const trackRef = useRef(null);
  const touchStartX = useRef(null);
  const [startIndex, setStartIndex] = useState(0);
  const [activeReelId, setActiveReelId] = useState(null);
  const [resetCounts, setResetCounts] = useState({});

  // Poll document.activeElement so even direct iframe-to-iframe clicks stop the previous reel
  useEffect(() => {
    const syncActiveIframe = () => {
      const el = document.activeElement;
      if (el && el.tagName === 'IFRAME' && el.dataset?.reelId) {
        const clickedId = el.dataset.reelId;
        setActiveReelId((prevId) => {
          if (prevId && prevId !== clickedId) {
            setResetCounts((counts) => ({
              ...counts,
              [prevId]: (counts[prevId] || 0) + 1,
            }));
          }
          return clickedId;
        });
      }
    };

    const interval = setInterval(syncActiveIframe, 150);
    window.addEventListener('blur', syncActiveIframe);
    return () => {
      clearInterval(interval);
      window.removeEventListener('blur', syncActiveIframe);
    };
  }, []);

  const handleSlide = (direction) => {
    const total = WATCH_AND_BUY_REELS.length;
    const track = trackRef.current;
    const stepPx = window.innerWidth < 640 ? 246 : 276;

    setStartIndex((prev) =>
      direction === 'right' ? (prev + 1) % total : (prev - 1 + total) % total
    );

    if (track) {
      track.style.transition = 'none';
      track.style.transform = `translateX(${direction === 'right' ? stepPx : -stepPx}px)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (trackRef.current) {
            trackRef.current.style.transition = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';
            trackRef.current.style.transform = 'translateX(0px)';
          }
        });
      });
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      handleSlide(diff > 0 ? 'right' : 'left');
    }
    touchStartX.current = null;
  };

  return (
    <section className="py-12 sm:py-16 bg-[#FDFBF7] border-t border-[#3A2E26]/10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 relative">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C97C5D]/10 text-[#C97C5D] text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2">
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Watch & Buy</span>
          </div>
          <h2 className="font-serif-brand text-2xl sm:text-4xl font-normal text-[#3A2E26]">
            See Hausmade™ Kesar Soap in Action
          </h2>
          <p className="text-xs sm:text-sm text-[#3A2E26]/65 mt-2">
            Swipe or use arrows to watch & tap Buy to order your pack.
          </p>
        </div>

        <div className="relative group">
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={() => handleSlide('left')}
            aria-label="Scroll left"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#3A2E26] border border-[#3A2E26]/15 shadow-lg absolute left-1 sm:-left-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer transition-all hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => handleSlide('right')}
            aria-label="Scroll right"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#3A2E26] border border-[#3A2E26]/15 shadow-lg absolute right-1 sm:-right-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer transition-all hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            className="overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div ref={trackRef} className="flex gap-4 pb-2 will-change-transform">
              {WATCH_AND_BUY_REELS.map((reel, idx) => {
                const order = (idx - startIndex + WATCH_AND_BUY_REELS.length) % WATCH_AND_BUY_REELS.length;
                return (
                  <div
                    key={reel.id}
                    style={{ order }}
                    className="w-[230px] sm:w-[260px] shrink-0 bg-white rounded-2xl border border-[#3A2E26]/10 shadow-sm overflow-hidden flex flex-col"
                  >
                    {/* Cropped Video-Only Frame (hides IG header, likes, share, and footer) */}
                    <div className="relative w-full h-[300px] sm:h-[325px] bg-black overflow-hidden">
                      <iframe
                        key={`${reel.id}-${resetCounts[reel.id] || 0}`}
                        data-reel-id={reel.id}
                        src={`https://www.instagram.com/reel/${reel.id}/embed/`}
                        title={reel.title}
                        scrolling="no"
                        className="w-full border-0 pointer-events-auto"
                        style={{
                          height: '620px',
                          marginTop: '-56px',
                        }}
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>

                    <div className="p-3 flex items-center justify-between gap-2 border-t border-[#3A2E26]/10 bg-[#FDFBF7]">
                      <span className="text-[11px] font-bold text-[#3A2E26] truncate">
                        {reel.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (onBuyClick) {
                            onBuyClick();
                          } else {
                            document.getElementById('product-selector')?.scrollIntoView({ behavior: 'smooth' });
                          }
                        }}
                        className="px-3 py-1.5 bg-[#3A2E26] hover:bg-black text-white text-[10px] font-bold uppercase tracking-wider rounded-md flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Buy</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
