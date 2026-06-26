import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FoodItem, FoodCategory, Language, OrderType, CartItem } from '../types';
import { FOOD_ITEMS, TRANSLATIONS } from '../data';

interface MenuScreenProps {
  language: Language;
  orderType: OrderType;
  cart: CartItem[];
  onOpenCustomization: (item: FoodItem) => void;
  onViewCart: () => void;
  onBackToWelcome: () => void;
}

export default function MenuScreen({
  language,
  orderType,
  cart,
  onOpenCustomization,
  onViewCart,
  onBackToWelcome
}: MenuScreenProps) {
  const t = TRANSLATIONS[language];
  const [activeCategory, setActiveCategory] = useState<FoodCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Human category labels
  const categories: { key: FoodCategory | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: t.all, icon: '🍽️' },
    { key: 'burgers', label: t.burgers, icon: '🍔' },
    { key: 'chicken', label: t.chicken, icon: '🍗' },
    { key: 'wraps', label: t.wraps, icon: '🌯' },
    { key: 'sides', label: t.sides, icon: '🍟' },
    { key: 'drinks', label: t.drinks, icon: '🥤' },
    { key: 'desserts', label: t.desserts, icon: '🍰' },
  ];

  // Filter items
  const filteredItems = useMemo(() => {
    return FOOD_ITEMS.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Cart math
  const cartItemCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.singleUnitPrice * item.quantity), 0);
  }, [cart]);

  return (
    <div className="w-full h-full flex flex-col justify-between bg-brand-navy relative overflow-hidden" id="menu-screen-container">
      
      {/* Header (120px tall) */}
      <div className="h-[130px] w-full flex items-center justify-between px-8 bg-brand-card/90 border-b border-white/10 z-20 shadow-md flex-shrink-0" id="menu-top-bar">
        {/* Left: Logo & Back Button */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onBackToWelcome}
            className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-white transition active-tactile"
            id="back-to-welcome-btn"
          >
            <i className="fa-solid fa-arrow-left text-xl"></i>
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-3xl">🍔</span>
              <span className="text-3xl font-extrabold text-white tracking-tight">Urban<span className="text-brand-orange">Bite</span></span>
            </div>
            <p className="text-xs text-gray-400 tracking-wider uppercase font-mono">{t.tagline}</p>
          </div>
        </div>

        {/* Center: Order Type Indicator */}
        <div 
          className="flex items-center gap-2 px-6 py-2 rounded-full bg-brand-orange/15 border border-brand-orange/30 text-brand-orange font-bold text-lg"
          id="order-type-badge-container"
        >
          <span>{orderType === 'dine-in' ? '🍽' : '🥡'}</span>
          <span className="uppercase">{orderType === 'dine-in' ? t.dineIn : t.takeaway}</span>
        </div>

        {/* Right: Interactive Cart Button */}
        <button 
          onClick={onViewCart}
          className="relative w-[76px] h-[76px] rounded-full bg-brand-card flex items-center justify-center border border-white/10 hover-glow active-tactile text-white shadow-lg cursor-pointer"
          id="kiosk-header-cart-btn"
        >
          <i className="fa-solid fa-cart-shopping text-2xl text-brand-yellow"></i>
          {cartItemCount > 0 && (
            <span 
              className="absolute -top-1 -right-1 bg-brand-orange text-white text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center border-2 border-brand-navy animate-bounce shadow"
              id="cart-badge-count"
            >
              {cartItemCount}
            </span>
          )}
        </button>
      </div>

      {/* Main Content (fixed size, inner scrollable) */}
      <div className="flex-1 w-full flex flex-col overflow-hidden px-8 pt-4 pb-2 z-10" id="menu-main-content">
        
        {/* Search Bar */}
        <div className="w-full mb-4 relative" id="menu-search-wrapper">
          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
            <i className="fa-solid fa-magnifying-glass"></i>
          </span>
          <input
            type="text"
            placeholder={language === 'ar' ? 'ابحث عن وجبتك المفضلة...' : language === 'fr' ? 'Rechercher un plat...' : 'Search for your favorite food...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-14 pl-14 pr-6 rounded-2xl bg-brand-card border border-white/10 text-white text-lg focus:outline-none focus:border-brand-orange transition-all"
            id="menu-search-input"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <i className="fa-solid fa-xmark text-lg"></i>
            </button>
          )}
        </div>

        {/* Horizontal Scrollable Categories Tab Strip */}
        <div 
          className="w-full flex gap-3 overflow-x-auto pb-4 no-scrollbar mb-4 flex-shrink-0"
          id="category-pill-strip"
        >
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-6 py-4 rounded-full text-lg font-bold flex items-center gap-2 whitespace-nowrap border transition-all active-tactile duration-200 cursor-pointer ${
                activeCategory === cat.key
                  ? 'bg-brand-orange border-brand-orange text-white glow-orange font-extrabold'
                  : 'bg-brand-card border-white/5 text-gray-300 hover:border-white/10'
              }`}
              id={`cat-pill-${cat.key}`}
            >
              <span className="text-xl">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Food Item Grid - Inner Scrollable Container */}
        <div 
          className="flex-1 overflow-y-auto no-scrollbar pb-24 grid grid-cols-2 gap-6"
          id="food-items-grid"
        >
          {filteredItems.length === 0 ? (
            <div className="col-span-2 flex flex-col items-center justify-center py-20 text-center" id="empty-results">
              <span className="text-6xl mb-4">🔍</span>
              <p className="text-gray-400 text-xl font-medium">
                {language === 'ar' ? 'لم يتم العثور على نتائج' : language === 'fr' ? 'Aucun résultat trouvé' : 'No matches found'}
              </p>
              <button 
                onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                className="mt-4 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-brand-orange font-semibold hover:bg-white/10"
              >
                {language === 'ar' ? 'عرض الكل' : language === 'fr' ? 'Tout afficher' : 'Show All'}
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layoutId={`food-card-${item.id}`}
                onClick={() => onOpenCustomization(item)}
                className="bg-brand-card rounded-[28px] overflow-hidden border border-white/5 flex flex-col justify-between hover:border-brand-orange/30 transition-all duration-300 shadow-xl glow-orange/5 hover:shadow-brand-orange/5 cursor-pointer relative group"
                id={`food-card-${item.id}`}
              >
                {/* Food Image Header */}
                <div className="relative h-[240px] overflow-hidden" id={`card-img-wrapper-${item.id}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {/* Badge Label (Bestseller or New) */}
                  {item.badge && (
                    <span 
                      className={`absolute top-4 left-4 px-4 py-1.5 rounded-full text-xs font-extrabold tracking-wide uppercase shadow ${
                        item.badge === 'BESTSELLER' 
                          ? 'bg-brand-orange text-white' 
                          : 'bg-brand-yellow text-brand-navy'
                      }`}
                      id={`badge-${item.id}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>

                {/* Card Info Details */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-3" id={`card-details-${item.id}`}>
                  <div>
                    <h3 className="text-[24px] font-bold text-white tracking-tight leading-tight mb-1 group-hover:text-brand-orange transition-colors duration-200">
                      {item.name}
                    </h3>
                    <p className="text-[15px] text-gray-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Pricing and Action row */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-[28px] font-extrabold text-brand-orange tracking-tight" id={`price-${item.id}`}>
                      ${item.price.toFixed(2)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCustomization(item);
                      }}
                      className="w-14 h-14 rounded-full bg-brand-orange text-white flex items-center justify-center hover:bg-brand-orange/90 transition shadow-lg hover:scale-110 active:scale-95 cursor-pointer"
                      id={`add-btn-${item.id}`}
                    >
                      <i className="fa-solid fa-plus text-xl"></i>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Sticky Checkout Banner */}
      <AnimatePresence>
        {cartItemCount > 0 && (
          <motion.div 
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 15 }}
            className="absolute bottom-0 inset-x-0 bg-brand-navy/95 backdrop-blur-md p-6 border-t border-white/10 z-30"
            id="bottom-view-order-bar"
          >
            <button
              onClick={onViewCart}
              className="w-full bg-brand-orange hover:bg-red-600 text-white text-2xl font-bold flex items-center justify-between px-10 rounded-[40px] shadow-lg glow-orange active-tactile transition-all duration-300 cursor-pointer"
              style={{ height: '90px' }}
              id="view-order-cta"
            >
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-bag-shopping text-2xl"></i>
                <span>
                  {t.viewOrder} ({cartItemCount} {cartItemCount === 1 ? t.item : t.items})
                </span>
              </div>
              <span className="text-3xl font-extrabold" id="view-order-total-price">
                ${cartTotal.toFixed(2)}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
