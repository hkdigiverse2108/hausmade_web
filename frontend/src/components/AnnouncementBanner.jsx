import React, { useState, useEffect } from 'react';
import { Copy, Check, Gift } from 'lucide-react';
import { getActiveCoupons } from '../utils/api';

export default function AnnouncementBanner({ settings }) {
  const [copied, setCopied] = useState(false);
  const [activeCoupons, setActiveCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActiveCoupons()
      .then(data => {
        setActiveCoupons(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // If admin explicitly turned off the banner, hide it
  if (settings && settings.active === false) {
    return null;
  }

  // Pick the featured coupon if loaded
  const selectedCode = settings?.coupon_code || '';
  const featuredCoupon = !loading && activeCoupons.length > 0
    ? (selectedCode ? activeCoupons.find(c => c.code === selectedCode) || activeCoupons[0] : activeCoupons[0])
    : null;

  const offerLine = '✨ GET EXTRA 5% INSTANT DISCOUNT ON ALL ONLINE PAYMENTS •  BUY 3 GET 1 FREE ON KESAR SOAP ✨';
  const couponCode = featuredCoupon?.code || '';
  const couponText = featuredCoupon
    ? (featuredCoupon.description || `Use code ${featuredCoupon.code} for ${featuredCoupon.discount > 0 ? `${(featuredCoupon.discount * 100).toFixed(0)}% OFF` : 'FREE SHIPPING'}`)
    : '';

  return (
    <div className="relative bg-gradient-to-r from-[#2D231C] via-[#3A2E26] to-[#2D231C] text-white py-2 text-[11px] sm:text-xs font-semibold overflow-hidden shadow-md z-50 border-b border-[#C97C5D]/40">
      <div className="animate-hm-marquee items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-8 px-4 whitespace-nowrap">
            <span className="tracking-wide text-[#F5E6D3]">
              {offerLine}
            </span>
            {couponText && (
              <span className="inline-flex items-center gap-2 text-amber-200 font-bold">
                <Gift className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{couponText}</span>
                {couponCode && (
                  <button
                    type="button"
                    onClick={() => handleCopy(couponCode)}
                    className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white px-2 py-0.5 rounded text-[10px] font-bold border border-white/25 cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-green-300" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'COPIED' : couponCode}</span>
                  </button>
                )}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
