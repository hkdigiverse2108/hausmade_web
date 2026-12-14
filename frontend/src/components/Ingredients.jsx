import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Flower2, Droplets, HeartHandshake, CheckCircle2, XCircle, Leaf, Award, ShieldCheck } from 'lucide-react';

export default function Ingredients({ settings }) {
  const [visibleCards, setVisibleCards] = useState([0, 1, 2, 3, 4, 5, 6, 7]);
  const [tableVisible, setTableVisible] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.search.includes('preview=true') || window.location.hash === '#difference';
    }
    return false;
  });
  const sectionRef = useRef(null);
  const tableRef = useRef(null);

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#difference' || window.location.search.includes('preview=true')) {
        setTableVisible(true);
        const el = document.getElementById('difference');
        if (el) {
          setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
        }
      }
    };
    window.addEventListener('hashchange', checkHash);
    checkHash();
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Icon mapping for dynamic ingredients from admin
  const iconMap = { Sparkles, Flower2, Droplets, HeartHandshake, Leaf, CheckCircle2, Award, ShieldCheck };

  const header = settings?.ingredients_header || {
    badge: "Pure & Honest",
    badge_icon: "Leaf",
    title_normal: "Ingredients You Can",
    title_highlight: "Pronounce",
    description: "Every bar is crafted with intention. No fillers, no mysterious chemicals, just whole plant remedies sourced from nature's finest botanicals."
  };

  const HeaderIcon = iconMap[header.badge_icon] || Leaf;

  // Visual style presets that cycle through for each ingredient
  const stylePresets = [
    { gradient: 'from-[#C97C5D]/20 to-[#E8A87C]/10', iconBg: 'bg-gradient-to-br from-[#C97C5D] to-[#E8A87C]', glow: 'shadow-[#C97C5D]/20', accent: '#C97C5D' },
    { gradient: 'from-[#7A8B6F]/20 to-[#A3B899]/10', iconBg: 'bg-gradient-to-br from-[#7A8B6F] to-[#A3B899]', glow: 'shadow-[#7A8B6F]/20', accent: '#7A8B6F' },
    { gradient: 'from-[#8C7A5B]/20 to-[#B8A88A]/10', iconBg: 'bg-gradient-to-br from-[#8C7A5B] to-[#B8A88A]', glow: 'shadow-[#8C7A5B]/20', accent: '#8C7A5B' },
    { gradient: 'from-[#5B8C7A]/20 to-[#89B8A3]/10', iconBg: 'bg-gradient-to-br from-[#5B8C7A] to-[#89B8A3]', glow: 'shadow-[#5B8C7A]/20', accent: '#5B8C7A' },
  ];

  const fallbackIngredients = [
    {
      name: 'Coconut Oil – Deep Nourishment & Softness',
      icon: 'Droplets',
      benefit: 'Enriched with Coconut Oil, Hausmade Kesar Soap helps nourish your skin, maintain its natural moisture, and leave it feeling soft, smooth, and refreshed after every bath. Naturally Soft. Beautifully Nourished.'
    },
    {
      name: 'Kesar – Natural Glow & Radiance',
      icon: 'Sparkles',
      benefit: "Enriched with the goodness of Kesar (Saffron), Hausmade Kesar Soap helps enhance your skin's natural glow and gives it a fresh, radiant appearance. Natural Glow. Timeless Radiance."
    },
    {
      name: 'Sandalwood – Cooling Comfort & Soothing Care',
      icon: 'Flower2',
      benefit: 'Enriched with the goodness of Sandalwood, Hausmade Kesar Soap provides a soothing and refreshing bathing experience, leaving your skin feeling cool, calm, and refreshed. Cooling Comfort. Naturally Refreshed.'
    },
    {
      name: 'Camphor – Refreshing Feel & Deep Cleansing',
      icon: 'Leaf',
      benefit: 'Enriched with the goodness of Camphor, Hausmade Kesar Soap helps cleanse away excess dirt and impurities while providing a refreshing bathing experience with a soothing, invigorating feel. Deep Cleansing. Instant Refreshment.'
    }
  ];

  const rawIngredients = settings?.ingredients && settings.ingredients.length > 0 ? settings.ingredients : fallbackIngredients;

  // Merge dynamic data with visual styles
  const ingredients = rawIngredients.map((item, idx) => ({
    ...item,
    icon: iconMap[item.icon] || Sparkles,
    ...stylePresets[idx % stylePresets.length]
  }));

  const diffSettings = settings?.difference || {
    badge: "The Difference",
    badge_icon: "Sparkles",
    title_normal: "Why Hausmade is",
    title_italic: "Different",
    description: "Mass-market soaps are technically synthetic detergent bars. Here is how we compare:",
    col1_title: "Botanical Quality",
    col2_title: "Mass-Market",
    col2_subtitle: "Synthetic bars",
    col3_title: "Hausmade™",
    col3_badge: "Best Choice",
    items: [
      { feature: '100% Handmade Process', commercial: false, pure: true, detail: 'Every Hausmade Kesar Soap is crafted through a completely handmade process, with care and attention to every detail.' },
      { feature: 'Kesar Glow Care', commercial: false, pure: true, detail: "Enriched with the goodness of Kesar (Saffron) to help enhance your skin's natural glow and radiance." },
      { feature: 'Coconut Oil Nourishment', commercial: false, pure: true, detail: 'Helps maintain skin moisture and leaves your skin feeling soft, smooth, and nourished.' },
      { feature: 'Sandalwood & Camphor Freshness', commercial: false, pure: true, detail: 'Combines the goodness of Sandalwood and Camphor to provide a refreshing and soothing bathing experience.' },
      { feature: 'No Added Sulphates', commercial: false, pure: true, detail: 'Thoughtfully formulated without added sulphates for a gentle cleansing experience.' }
    ],
    footer_icon: "Leaf",
    footer_text: "100% Verified Botanical Ingredients"
  };

  const DiffBadgeIcon = iconMap[diffSettings.badge_icon] || Sparkles;
  const DiffFooterIcon = iconMap[diffSettings.footer_icon] || Leaf;

  const comparison = diffSettings.items && diffSettings.items.length > 0 ? diffSettings.items : [
    { feature: '100% Handmade Process', commercial: false, pure: true, detail: 'Every Hausmade Kesar Soap is crafted through a completely handmade process, with care and attention to every detail.' },
    { feature: 'Kesar Glow Care', commercial: false, pure: true, detail: "Enriched with the goodness of Kesar (Saffron) to help enhance your skin's natural glow and radiance." },
    { feature: 'Coconut Oil Nourishment', commercial: false, pure: true, detail: 'Helps maintain skin moisture and leaves your skin feeling soft, smooth, and nourished.' },
    { feature: 'Sandalwood & Camphor Freshness', commercial: false, pure: true, detail: 'Combines the goodness of Sandalwood and Camphor to provide a refreshing and soothing bathing experience.' },
    { feature: 'No Added Sulphates', commercial: false, pure: true, detail: 'Thoughtfully formulated without added sulphates for a gentle cleansing experience.' }
  ];

  // Intersection observer for staggered card animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Stagger card reveals
            ingredients.forEach((_, idx) => {
              setTimeout(() => {
                setVisibleCards(prev => [...new Set([...prev, idx])]);
              }, idx * 180);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Table animation observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTableVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    if (tableRef.current) observer.observe(tableRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="ingredients" className="py-20 lg:py-32 bg-[#F5F1E8] scroll-mt-20 relative overflow-hidden border-t border-[#3A2E26]/5">

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          {header.badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#8C7A5B]/10 border border-[#8C7A5B]/20 mb-4">
              <HeaderIcon className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span className="text-[#8C7A5B] font-bold text-xs uppercase tracking-widest">{header.badge}</span>
            </div>
          )}
          <h2 className="font-serif-brand text-3xl sm:text-4xl lg:text-5xl font-normal text-[#3A2E26] mt-2 leading-tight">
            {header.title_normal || "Ingredients You Can"}{' '}
            {header.title_highlight && (
              <span className="relative inline-block text-[#3A2E26]">
                {header.title_highlight}
                <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 200 8" fill="none">
                  <path d="M2 6C50 2 150 2 198 6" stroke="#8C7A5B" strokeWidth="3" strokeLinecap="round" opacity="0.3"/>
                </svg>
              </span>
            )}
          </h2>
          {header.description && (
            <p className="text-[#3A2E26]/70 mt-4 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              {header.description}
            </p>
          )}
        </div>

        {/* Premium Ingredients Grid */}
        <div ref={sectionRef} className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-14 sm:mb-24">
          {ingredients.map((item, idx) => {
            const Icon = item.icon;
            const isVisible = visibleCards.includes(idx);
            return (
              <div
                key={idx}
                className={`group relative transition-all duration-700 ease-out ${
                  isVisible 
                    ? 'opacity-100 translate-y-0' 
                    : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${idx * 80}ms` }}
              >
                {/* Clean Editorial Card */}
                <div className="relative bg-[#FDFBF7] p-6 sm:p-8 rounded-t-[4rem] rounded-b-2xl border border-[#3A2E26]/5 shadow-sm hover:shadow-lg transition-all duration-500 transform group-hover:-translate-y-1 flex flex-col items-center text-center justify-between h-full overflow-hidden hover:bg-white pt-10">
                  <div className="relative z-10 flex flex-col items-center">
                    {/* Clean Icon */}
                    <div className="w-16 h-16 rounded-full border border-[#8C7A5B]/20 flex items-center justify-center mb-6 text-[#8C7A5B] bg-[#F5F1E8]/50 group-hover:bg-[#8C7A5B]/10 transition-colors duration-300">
                      <Icon className="w-7 h-7" />
                    </div>

                    {/* Content */}
                    <h3 className="font-serif-brand font-bold text-lg sm:text-xl text-[#3A2E26] mb-3 leading-snug">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[#3A2E26]/70 leading-relaxed font-light">
                      {item.benefit}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Premium Comparison Chart */}
        <div 
          id="difference"
          ref={tableRef}
          className={`relative max-w-4xl mx-auto transition-all duration-1000 ease-out scroll-mt-24 ${
            tableVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          }`}
        >
          <div className="relative max-w-full overflow-hidden bg-white p-6 sm:p-10 md:p-12 rounded-[2rem] border border-[#3A2E26]/5 shadow-xl transform transition-all duration-500 hover:shadow-2xl">
            
            <div className="text-center mb-8 sm:mb-10">
              {diffSettings.badge && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8C7A5B]/10 border border-[#8C7A5B]/20 mb-3">
                  <DiffBadgeIcon className="w-3.5 h-3.5 text-[#8C7A5B]" />
                  <span className="text-[#8C7A5B] font-bold text-[10px] uppercase tracking-widest">{diffSettings.badge}</span>
                </div>
              )}
              <h3 className="font-serif-brand text-2xl sm:text-3xl lg:text-4xl font-normal text-[#3A2E26]">
                {diffSettings.title_normal}{' '}
                {diffSettings.title_italic && <span className="italic text-[#8C7A5B]">{diffSettings.title_italic}</span>}
              </h3>
              {diffSettings.description && (
                <p className="text-sm sm:text-base text-[#3A2E26]/60 mt-2 max-w-lg mx-auto">
                  {diffSettings.description}
                </p>
              )}
            </div>

            <div className="overflow-x-auto w-full rounded-2xl border border-[#3A2E26]/5 shadow-inner bg-[#FDFBF7]/60 backdrop-blur-sm scrollbar-thin">
              <table className="w-full min-w-[520px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#3A2E26]/10">
                    <th className="py-5 px-4 sm:px-6 font-bold text-xs sm:text-sm text-[#3A2E26] uppercase tracking-wider">
                      {diffSettings.col1_title || "Botanical Quality"}
                    </th>
                    <th className="py-5 px-4 sm:px-6 font-bold text-xs sm:text-sm text-center text-[#3A2E26]/50 uppercase tracking-wider">
                      <span className="inline-flex flex-col items-center">
                        <span className="text-xs">{diffSettings.col2_title || "Mass-Market"}</span>
                        {diffSettings.col2_subtitle && <span className="text-[10px] text-[#3A2E26]/40 font-normal normal-case">{diffSettings.col2_subtitle}</span>}
                      </span>
                    </th>
                    <th className="py-5 px-4 sm:px-6 font-bold text-xs sm:text-sm text-center text-[#8C7A5B] bg-gradient-to-b from-[#8C7A5B]/10 to-[#8C7A5B]/5 relative uppercase tracking-wider">
                      <span className="relative z-10 flex flex-col items-center">
                        <span className="text-xs">{diffSettings.col3_title || "Hausmade™"}</span>
                        {diffSettings.col3_badge && (
                          <span className="text-[10px] text-white bg-[#8C7A5B] px-2.5 py-0.5 rounded-full mt-1 font-bold tracking-wider shadow-sm">
                            {diffSettings.col3_badge}
                          </span>
                        )}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3A2E26]/5 text-sm sm:text-base">
                  {comparison.map((row, index) => (
                    <tr 
                      key={index} 
                      className={`group hover:bg-[#8C7A5B]/5 transition-all duration-500 ${
                        tableVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                      }`}
                      style={{ transitionDelay: `${400 + index * 120}ms` }}
                    >
                      <td className="py-4 sm:py-5 px-4 sm:px-6 transition-all duration-300 group-hover:pl-7">
                        <p className="font-semibold text-[#3A2E26] text-sm sm:text-base group-hover:text-[#8C7A5B] transition-colors">{row.feature}</p>
                        {row.detail && <p className="text-[11px] sm:text-xs text-[#3A2E26]/50 mt-0.5 leading-relaxed">{row.detail}</p>}
                      </td>
                      <td className="py-4 sm:py-5 px-4 sm:px-6 text-center">
                        <div className="flex items-center justify-center">
                          {row.commercial ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#8C7A5B]/15 border border-[#8C7A5B]/20 flex items-center justify-center">
                              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#8C7A5B]" />
                            </div>
                          ) : (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F5F1E8] border border-[#3A2E26]/10 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-[#FDFBF7]">
                              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500/60" />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 sm:py-5 px-4 sm:px-6 text-center bg-[#8C7A5B]/5 group-hover:bg-[#8C7A5B]/10 transition-colors">
                        <div className="flex items-center justify-center">
                          {row.pure ? (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#8C7A5B]/15 border border-[#8C7A5B]/20 flex items-center justify-center transition-all duration-300 group-hover:scale-125 group-hover:bg-[#8C7A5B]/25 group-hover:shadow-md group-hover:shadow-[#8C7A5B]/20">
                              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#8C7A5B]" />
                            </div>
                          ) : (
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F5F1E8] border border-[#3A2E26]/10 flex items-center justify-center">
                              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500/60" />
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom trust badge */}
            {diffSettings.footer_text && (
               <div className="flex items-center justify-center gap-2 mt-6 sm:mt-8">
                 <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FDFBF7] border border-[#8C7A5B]/15 shadow-sm">
                   <DiffFooterIcon className="w-3.5 h-3.5 text-[#8C7A5B]" />
                   <span className="text-[11px] sm:text-xs font-bold text-[#3A2E26]/60 uppercase tracking-wider">{diffSettings.footer_text}</span>
                 </div>
               </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
