import React from 'react';
import { motion } from 'motion/react';
import { OrderType, Language } from '../types';
import { TRANSLATIONS } from '../data';

interface AttractScreenProps {
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onProceed: () => void;
}

export default function AttractScreen({
  orderType,
  setOrderType,
  language,
  setLanguage,
  onProceed
}: AttractScreenProps) {
  const t = TRANSLATIONS[language];

  return (
    <div 
      className="relative w-full h-full flex flex-col justify-between items-center overflow-hidden bg-cover bg-center select-none"
      style={{ 
        backgroundImage: `url('https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1080')` 
      }}
      id="attract-screen-container"
    >
      {/* Dark overlay for rich contrast and high legibility */}
      <div className="absolute inset-0 bg-black/65 z-0" />

      {/* Top Section: Branding Logo Area */}
      <motion.div 
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full text-center pt-24 px-8 z-10"
        id="kiosk-branding-header"
      >
        <div className="inline-flex items-center justify-center bg-black/30 backdrop-blur-md px-8 py-4 rounded-3xl border border-white/10 shadow-lg mb-4">
          <span className="text-7xl mr-4 drop-shadow-lg" role="img" aria-label="burger">🍔</span>
          <span className="text-7xl font-extrabold tracking-tight text-white">
            Urban<span className="text-brand-orange">Bite</span>
          </span>
        </div>
        <p className="text-2xl font-semibold tracking-[0.25em] text-gray-300 uppercase mt-2">
          {t.tagline}
        </p>
      </motion.div>

      {/* Center Section: Animated Tap to Order Button */}
      <div className="flex flex-col items-center justify-center z-10 w-full" id="tap-to-order-section">
        <motion.button
          onClick={onProceed}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative w-[280px] h-[280px] rounded-full flex flex-col items-center justify-center p-4 focus:outline-none cursor-pointer glow-orange-lg active-tactile bg-gradient-to-br from-brand-orange to-red-600 border-4 border-white/20"
          id="tap-to-order-btn"
        >
          {/* Pulsing ring inside/around */}
          <span className="absolute inset-0 rounded-full bg-brand-orange/40 animate-ping -z-10" />
          
          <i className="fa-solid fa-hand-pointer text-5xl text-white mb-4 animate-bounce"></i>
          <span className="text-white text-3xl font-extrabold tracking-wider leading-tight text-center drop-shadow-md">
            {t.tapToOrder}
          </span>
        </motion.button>
      </div>

      {/* Bottom Controls Panel */}
      <div className="w-full flex flex-col items-center gap-6 pb-8 px-8 z-10 bg-gradient-to-t from-brand-navy via-brand-navy/95 to-transparent pt-12" id="kiosk-attract-controls">
        
        {/* Dine In vs Takeaway Toggle Selector */}
        <div className="w-full max-w-[720px] flex gap-4" id="order-type-picker">
          <button
            onClick={() => setOrderType('dine-in')}
            className={`flex-1 flex items-center justify-center gap-3 py-6 px-4 rounded-[40px] text-2xl font-bold transition-all duration-300 active-tactile border-2 ${
              orderType === 'dine-in'
                ? 'bg-brand-orange border-brand-orange text-white glow-orange scale-102'
                : 'bg-brand-card/70 border-white/10 text-gray-300 hover:border-white/30'
            }`}
            style={{ height: '90px' }}
            id="order-type-dine-in"
          >
            <span className="text-3xl">🍽</span> {t.dineIn}
          </button>
          
          <button
            onClick={() => setOrderType('takeaway')}
            className={`flex-1 flex items-center justify-center gap-3 py-6 px-4 rounded-[40px] text-2xl font-bold transition-all duration-300 active-tactile border-2 ${
              orderType === 'takeaway'
                ? 'bg-brand-orange border-brand-orange text-white glow-orange scale-102'
                : 'bg-brand-card/70 border-white/10 text-gray-300 hover:border-white/30'
            }`}
            style={{ height: '90px' }}
            id="order-type-takeaway"
          >
            <span className="text-3xl">🥡</span> {t.takeaway}
          </button>
        </div>

        {/* Language Selector row */}
        <div className="flex gap-3 justify-center mt-2" id="language-selector-pills">
          {(['en', 'ar', 'fr'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-6 py-3 rounded-full text-lg font-bold uppercase transition-all active-tactile ${
                language === lang
                  ? 'bg-brand-yellow text-brand-navy shadow-md font-extrabold'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
              id={`lang-pill-${lang}`}
            >
              {lang === 'ar' ? 'عربي' : lang === 'fr' ? 'FR' : 'EN'}
            </button>
          ))}
        </div>

        {/* Scrolling Promotional Marquee Strip */}
        <div className="w-full overflow-hidden bg-brand-orange/15 border-y border-brand-orange/30 py-3 mt-4" id="promotional-marquee">
          <div className="animate-marquee whitespace-nowrap">
            <span className="text-xl font-medium text-brand-yellow px-4">{t.comboDeal}</span>
            <span className="text-xl font-medium text-brand-yellow px-4">{t.comboDeal}</span>
            <span className="text-xl font-medium text-brand-yellow px-4">{t.comboDeal}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
