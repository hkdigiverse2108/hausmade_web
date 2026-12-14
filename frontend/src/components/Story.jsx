import React from 'react';
import { Heart, Sparkles, Sprout, Leaf, Award, ShieldCheck, Flower2, Droplets, HeartHandshake, CheckCircle2 } from 'lucide-react';

export default function Story({ settings }) {
  const title = settings?.title || "One Soap. Face to Body.";
  const subtitle = settings?.subtitle || "Our Story – HAUSMADE";
  const paragraph1 = settings?.paragraph1 || "At HAUSMADE, we believe that skincare should be simple, effective, and inspired by the goodness of nature.\n\nOur journey began with a vision to create a soap that brings together traditional ingredients, thoughtful formulation, and everyday luxury — while avoiding unnecessary harsh chemicals.\n\nToday, many people use separate products for facial cleansing and body bathing. We wanted to make skincare simpler by creating one versatile bathing bar designed for both facial cleansing and full-body bathing.";
  const paragraph2 = settings?.paragraph2 || "Introducing Hausmade Kesar Soap — thoughtfully crafted with the goodness of Kesar (Saffron), Sandalwood, Camphor, and Coconut Oil to deliver a refreshing, nourishing, and glow-enhancing bathing experience.\n\nEvery Hausmade Kesar Soap is crafted through a completely handmade process, reflecting our dedication to careful preparation, attention to detail, and quality at every step.\n\nWe believe that quality matters. That's why our formulation is made without added sulphates, offering a gentle cleansing experience that helps remove excess dirt and impurities while leaving your skin feeling soft, smooth, and refreshed.\n\nDesigned with everyday convenience in mind, Hausmade Kesar Soap brings facial cleansing and full-body bathing together in one thoughtfully crafted bar. Its glow-enhancing care helps your skin look fresh and naturally radiant.\n\nBecause self-care shouldn't be complicated. It should be a part of every day.";
  const imageUrl = settings?.image_url || "/images/founder-workshop.png";
  const authorName = settings?.author_name || "HAUSMADE – One Soap. Face to Body.";
  const authorTitle = settings?.author_title || "Reveal Your Artisanal Beauty";

  const iconMap = {
    Sprout, Sparkles, Leaf, Award, ShieldCheck, Flower2, Droplets, HeartHandshake, CheckCircle2
  };

  const defaultPillars = [
    { title: "100% Handmade Process", subtitle: "Crafted with care and attention to every detail", icon: "Sprout" },
    { title: "No Added Sulphates", subtitle: "Thoughtfully formulated for gentle cleansing", icon: "Sparkles" }
  ];

  const rawPillars = settings?.pillars && settings.pillars.length > 0 ? settings.pillars : defaultPillars;

  return (
    <section id="story" className="py-24 lg:py-36 bg-[#FDFBF7] scroll-mt-20 relative overflow-hidden border-t border-b border-[#3A2E26]/5">
      {/* Decorative oversized watermark */}
      <div className="absolute top-0 left-0 text-[#3A2E26]/[0.02] font-serif-brand text-[30rem] leading-none select-none pointer-events-none -translate-y-1/4 -translate-x-1/4">
        H
      </div>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Workshop Image Frame */}
          <div className="lg:col-span-5 relative order-2 lg:order-1 flex justify-center">
            <div className="relative w-full max-w-sm lg:max-w-md group">
              <div className="absolute -inset-4 border border-[#C97C5D]/30 rounded-t-full rounded-b-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
              <div className="relative rounded-t-full rounded-b-[2rem] overflow-hidden shadow-2xl border border-[#3A2E26]/10 transform transition-transform duration-700 group-hover:-translate-y-2">
                <img
                  src={imageUrl}
                  alt="Founder Crafting Soap in Workshop"
                  className="w-full h-[450px] sm:h-[550px] md:h-[650px] object-cover transition-transform duration-[20s] hover:scale-110"
                />
                <div className="absolute bottom-6 left-6 right-6 bg-[#FDFBF7]/90 backdrop-blur-xl p-6 rounded-3xl border border-[#3A2E26]/5 shadow-lg text-center transform translate-y-2 opacity-90 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <p className="font-serif-brand text-xl text-[#3A2E26]">{authorName}</p>
                  <p className="text-[10px] text-[#C97C5D] uppercase tracking-[0.2em] mt-1.5 font-bold">{authorTitle}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Story Narrative Text */}
          <div className="lg:col-span-7 space-y-10 order-1 lg:order-2 lg:pl-12 relative z-10">
            <div className="flex items-center gap-4">
              <span className="h-[1px] w-12 bg-[#3A2E26]/20"></span>
              <span className="text-[#8C7A5B] font-bold text-xs uppercase tracking-[0.2em]">{subtitle}</span>
            </div>

            <h2 className="font-serif-brand text-4xl sm:text-5xl lg:text-7xl font-normal text-[#3A2E26] leading-[1.05] tracking-tight">
              {title}
            </h2>

            <div className="space-y-5 text-base sm:text-lg lg:text-xl text-[#3A2E26]/75 leading-relaxed font-light">
              {String(paragraph1 || '').split('\n\n').filter(Boolean).map((p, i) => (
                <p
                  key={`p1-${i}`}
                  className={i === 0 ? "first-letter:text-7xl first-letter:font-serif-brand first-letter:text-[#C97C5D] first-letter:mr-3 first-letter:float-left first-letter:leading-[0.8]" : ""}
                >
                  {p}
                </p>
              ))}
              {String(paragraph2 || '').split('\n\n').filter(Boolean).map((p, i) => (
                <p key={`p2-${i}`}>{p}</p>
              ))}
            </div>

            {/* Micro Pillars */}
            {rawPillars.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-[#3A2E26]/10 mt-8">
                {rawPillars.map((pillar, idx) => {
                  const Icon = iconMap[pillar.icon] || Sprout;
                  return (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="mt-1 shrink-0 p-3 rounded-full bg-[#C97C5D]/5 border border-[#C97C5D]/10">
                        <Icon className="w-5 h-5 text-[#C97C5D]" />
                      </div>
                      <div>
                        <h4 className="font-serif-brand font-bold text-lg text-[#3A2E26]">{pillar.title}</h4>
                        <p className="text-sm text-[#3A2E26]/60 mt-1">{pillar.subtitle}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}
