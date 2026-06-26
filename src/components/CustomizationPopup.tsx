import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FoodItem, SizeOption, ExtraOption, CartItem, Language } from '../types';
import { SIZE_OPTIONS, EXTRA_OPTIONS, TRANSLATIONS } from '../data';

interface CustomizationPopupProps {
  item: FoodItem | null;
  language: Language;
  onClose: () => void;
  onAddToCart: (cartItem: Omit<CartItem, 'cartItemId'>) => void;
}

export default function CustomizationPopup({
  item,
  language,
  onClose,
  onAddToCart
}: CustomizationPopupProps) {
  const t = TRANSLATIONS[language];

  // Local state for options
  const [selectedSize, setSelectedSize] = useState<SizeOption>(SIZE_OPTIONS[0]);
  const [selectedExtras, setSelectedExtras] = useState<ExtraOption[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isSuccessFlash, setIsSuccessFlash] = useState(false);

  // Reset states when item changes
  useEffect(() => {
    if (item) {
      setSelectedSize(SIZE_OPTIONS[0]);
      setSelectedExtras([]);
      setSpecialInstructions('');
      setQuantity(1);
      setIsSuccessFlash(false);
    }
  }, [item]);

  // Compute live price
  const singleUnitPrice = useMemo(() => {
    if (!item) return 0;
    const base = item.price;
    const sizeAddon = selectedSize.price;
    const extrasAddon = selectedExtras.reduce((sum, ext) => sum + ext.price, 0);
    return base + sizeAddon + extrasAddon;
  }, [item, selectedSize, selectedExtras]);

  const totalPrice = useMemo(() => {
    return singleUnitPrice * quantity;
  }, [singleUnitPrice, quantity]);

  if (!item) return null;

  // Toggle extras selection
  const handleToggleExtra = (extra: ExtraOption) => {
    if (selectedExtras.some((ext) => ext.id === extra.id)) {
      setSelectedExtras(selectedExtras.filter((ext) => ext.id !== extra.id));
    } else {
      setSelectedExtras([...selectedExtras, extra]);
    }
  };

  // Submit customization
  const handleSubmit = () => {
    // Show brief checkmark success animation
    setIsSuccessFlash(true);
    setTimeout(() => {
      onAddToCart({
        foodItem: item,
        size: selectedSize,
        extras: selectedExtras,
        specialInstructions,
        quantity,
        singleUnitPrice
      });
      setIsSuccessFlash(false);
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      <div className="absolute inset-0 z-50 flex items-end justify-center select-none" id="popup-overlay-container">
        
        {/* Semi-transparent dark overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black z-40 cursor-pointer"
          id="customization-backdrop"
        />

        {/* Main Customization Panel */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full h-[82%] bg-brand-navy rounded-t-[36px] border-t border-white/15 z-50 shadow-2xl flex flex-col justify-between overflow-hidden"
          id="customization-panel"
        >
          {/* Top decorative handles for physical-looking slider */}
          <div className="w-20 h-1.5 bg-white/20 rounded-full mx-auto my-3 flex-shrink-0" id="panel-slider-indicator" />

          {/* Core Content - Scrollable to prevent overflow */}
          <div className="flex-1 overflow-y-auto no-scrollbar px-8 pb-4 flex flex-col gap-6" id="customization-scroll-area">
            
            {/* Header Image Area */}
            <div className="relative w-full h-[280px] rounded-3xl overflow-hidden shadow-lg border border-white/5 flex-shrink-0" id="customization-food-img-wrapper">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/30 to-transparent" />
              
              {/* Floating Item Category Info */}
              <span className="absolute bottom-4 left-6 bg-brand-orange text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                {item.category}
              </span>
            </div>

            {/* Food Title and description */}
            <div id="customization-header-text">
              <h2 className="text-4xl font-extrabold text-white tracking-tight mb-2">
                {item.name}
              </h2>
              <p className="text-lg text-gray-400 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Section: Choose Size */}
            <div className="flex flex-col gap-3" id="choose-size-section">
              <h3 className="text-xl font-bold text-white tracking-wide uppercase flex items-center gap-2">
                <span className="text-brand-orange">📐</span> {t.chooseSize}
              </h3>
              <div className="grid grid-cols-3 gap-3" id="sizes-grid">
                {SIZE_OPTIONS.map((size) => {
                  const isSelected = selectedSize.name === size.name;
                  return (
                    <button
                      key={size.name}
                      onClick={() => setSelectedSize(size)}
                      className={`py-5 px-3 rounded-[20px] text-lg font-bold flex flex-col items-center justify-center gap-1 border-2 transition-all active-tactile duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-brand-orange border-brand-orange text-white glow-orange font-extrabold'
                          : 'bg-brand-card border-white/10 text-gray-300 hover:border-white/20'
                      }`}
                      id={`size-pill-${size.name}`}
                    >
                      <span>{size.name}</span>
                      <span className={`text-sm ${isSelected ? 'text-brand-yellow font-extrabold' : 'text-gray-400'}`}>
                        {size.price === 0 ? '+$0.00' : `+$${size.price.toFixed(2)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section: Add Extras */}
            <div className="flex flex-col gap-3" id="add-extras-section">
              <h3 className="text-xl font-bold text-white tracking-wide uppercase flex items-center gap-2">
                <span className="text-brand-yellow">✨</span> {t.addExtras}
              </h3>
              <div className="flex flex-wrap gap-3" id="extras-chips-wrapper">
                {EXTRA_OPTIONS.map((extra) => {
                  const isSelected = selectedExtras.some((ext) => ext.id === extra.id);
                  return (
                    <button
                      key={extra.id}
                      onClick={() => handleToggleExtra(extra)}
                      className={`py-4 px-6 rounded-[20px] text-base font-bold flex items-center gap-2 border-2 transition-all active-tactile duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-brand-orange/20 border-brand-orange text-white glow-orange font-extrabold'
                          : 'bg-brand-card border-white/10 text-gray-300 hover:border-white/20'
                      }`}
                      id={`extra-chip-${extra.id}`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${
                        isSelected 
                          ? 'bg-brand-orange border-brand-orange text-white' 
                          : 'border-white/30 text-transparent'
                      }`}>
                        {isSelected && <i className="fa-solid fa-check text-[10px]"></i>}
                      </span>
                      <span>{extra.name}</span>
                      <span className="text-xs text-brand-orange font-semibold">
                        (+${extra.price.toFixed(2)})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section: Special Instructions */}
            <div className="flex flex-col gap-3" id="special-instructions-section">
              <h3 className="text-xl font-bold text-white tracking-wide uppercase flex items-center gap-2">
                <span className="text-brand-yellow">✍️</span> {t.specialInstructions}
              </h3>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder={t.instructionsPlaceholder}
                rows={3}
                className="w-full rounded-[20px] bg-brand-card border border-white/10 p-5 text-white text-base focus:outline-none focus:border-brand-orange resize-none"
                id="special-instructions-input"
              />
            </div>
          </div>

          {/* Sticky Bottom Actions Container with Quantity & Add to Cart button */}
          <div className="bg-brand-card border-t border-white/10 p-6 flex flex-col gap-5 flex-shrink-0" id="customization-footer">
            
            {/* Quantity selection row */}
            <div className="flex items-center justify-between px-2" id="quantity-control-row">
              <span className="text-xl font-bold text-white uppercase tracking-wider">
                {language === 'ar' ? 'الكمية' : language === 'fr' ? 'Quantité' : 'Quantity'}
              </span>
              <div className="flex items-center gap-6 bg-brand-navy rounded-full p-1 border border-white/10 shadow-inner">
                {/* Minus Button */}
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold transition duration-200 cursor-pointer ${
                    quantity > 1 
                      ? 'bg-brand-orange text-white hover:bg-brand-orange/90 active-tactile' 
                      : 'bg-white/5 text-white/20 cursor-not-allowed'
                  }`}
                  disabled={quantity <= 1}
                  id="qty-minus-btn"
                >
                  <i className="fa-solid fa-minus"></i>
                </button>
                
                {/* Quantity Count */}
                <span className="text-3xl font-extrabold text-white w-12 text-center font-mono" id="qty-count-text">
                  {quantity}
                </span>

                {/* Plus Button */}
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-14 h-14 rounded-full bg-brand-orange text-white flex items-center justify-center text-2xl font-bold hover:bg-brand-orange/90 active-tactile transition duration-200 cursor-pointer"
                  id="qty-plus-btn"
                >
                  <i className="fa-solid fa-plus"></i>
                </button>
              </div>
            </div>

            {/* Main Action Buttons */}
            <div className="flex gap-4" id="customization-action-buttons">
              {/* Cancel Button */}
              <button
                onClick={onClose}
                className="flex-1 border-2 border-white/15 hover:border-white/30 text-white rounded-[40px] text-xl font-bold transition-colors active-tactile flex items-center justify-center cursor-pointer"
                style={{ height: '90px' }}
                id="cancel-customization-btn"
              >
                {t.cancel}
              </button>

              {/* Add to Cart CTA with total price */}
              <button
                onClick={handleSubmit}
                className="flex-2 bg-brand-orange hover:bg-red-600 text-white rounded-[40px] text-xl font-bold flex items-center justify-center gap-3 transition-all duration-300 shadow-lg glow-orange active-tactile cursor-pointer"
                style={{ height: '90px' }}
                id="add-to-cart-cta"
              >
                <i className="fa-solid fa-basket-shopping text-xl"></i>
                <span>{t.addToCart}</span>
                <span className="bg-black/20 px-4 py-1 rounded-full text-brand-yellow font-extrabold text-lg">
                  ${totalPrice.toFixed(2)}
                </span>
              </button>
            </div>
          </div>

          {/* Full Screen Success Overlay Animation */}
          <AnimatePresence>
            {isSuccessFlash && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-brand-navy/95 z-[60] flex flex-col items-center justify-center"
                id="success-overlay"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', damping: 12 }}
                  className="w-32 h-32 rounded-full bg-brand-orange flex items-center justify-center shadow-lg glow-orange mb-6"
                >
                  <i className="fa-solid fa-check text-white text-6xl"></i>
                </motion.div>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-white text-3xl font-extrabold tracking-tight"
                >
                  {t.addedToCart}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
