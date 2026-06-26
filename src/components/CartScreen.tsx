import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Language, OrderType } from '../types';
import { TRANSLATIONS } from '../data';

interface CartScreenProps {
  cart: CartItem[];
  language: Language;
  orderType: OrderType;
  onClose: () => void;
  onClearAll: () => void;
  onUpdateQuantity: (cartItemId: string, change: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToPayment: (discountAmount: number, discountCode: string) => void;
}

export default function CartScreen({
  cart,
  language,
  orderType,
  onClose,
  onClearAll,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToPayment
}: CartScreenProps) {
  const t = TRANSLATIONS[language];

  // Promo code states
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);

  // Cart subtotal
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.singleUnitPrice * item.quantity), 0);
  }, [cart]);

  // Compute discount based on applied promo code
  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (appliedPromo === 'URBAN20') {
      return subtotal * 0.20; // 20% discount
    }
    if (appliedPromo === 'FREEFRIES') {
      return Math.min(subtotal, 4.50); // $4.50 off
    }
    if (appliedPromo === 'BITE10') {
      return subtotal * 0.10; // 10% discount
    }
    return 0;
  }, [appliedPromo, subtotal]);

  // Tax and Grand Total
  const tax = useMemo(() => {
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    return taxableAmount * 0.15; // 15% Tax rate
  }, [subtotal, discountAmount]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal - discountAmount + tax);
  }, [subtotal, discountAmount, tax]);

  // Apply code action
  const handleApplyPromo = () => {
    const normalized = promoCodeInput.trim().toUpperCase();
    setPromoError(null);
    setPromoSuccess(null);

    if (normalized === 'URBAN20' || normalized === 'FREEFRIES' || normalized === 'BITE10') {
      setAppliedPromo(normalized);
      setPromoSuccess(t.promoApplied + ` (${normalized})`);
    } else {
      setPromoError(t.invalidPromo);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoSuccess(null);
    setPromoCodeInput('');
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 220 }}
      className="absolute inset-0 bg-brand-navy z-40 flex flex-col justify-between overflow-hidden select-none"
      id="cart-screen-root"
    >
      {/* Top Navigation Bar */}
      <div className="h-[130px] w-full flex items-center justify-between px-8 bg-brand-card/90 border-b border-white/10 z-20 flex-shrink-0" id="cart-header">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-white transition active-tactile cursor-pointer"
            id="cart-back-btn"
          >
            <i className="fa-solid fa-arrow-left text-2xl"></i>
          </button>
          <span className="text-3xl font-extrabold text-white tracking-tight" id="cart-title">
            {t.yourOrder}
          </span>
        </div>

        {/* Order Type and Clear All button */}
        <div className="flex items-center gap-4">
          <span className="px-5 py-2.5 rounded-full bg-brand-orange/15 border border-brand-orange/30 text-brand-orange text-lg font-bold uppercase">
            {orderType === 'dine-in' ? '🍽 ' + t.dineIn : '🥡 ' + t.takeaway}
          </span>
          {cart.length > 0 && (
            <button
              onClick={onClearAll}
              className="px-6 py-3 rounded-full bg-red-600/10 border border-red-600/30 text-red-400 font-bold hover:bg-red-600/20 active-tactile transition cursor-pointer"
              id="clear-cart-btn"
            >
              {t.clearAll}
            </button>
          )}
        </div>
      </div>

      {/* Main Column */}
      <div className="flex-1 w-full flex flex-col overflow-hidden px-8 pt-6 pb-2" id="cart-body-content">
        {cart.length === 0 ? (
          // Empty State view
          <div className="flex-1 flex flex-col items-center justify-center text-center py-24" id="cart-empty-view">
            <div className="w-40 h-40 rounded-full bg-white/5 flex items-center justify-center border border-white/10 mb-8" id="cart-empty-icon">
              <i className="fa-solid fa-cart-shopping text-6xl text-gray-500"></i>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">
              {language === 'ar' ? 'سلة التسوق فارغة' : language === 'fr' ? 'Votre panier est vide' : 'Your cart is empty'}
            </h2>
            <p className="text-lg text-gray-400 max-w-[480px] leading-relaxed mb-8">
              {language === 'ar' 
                ? 'يبدو أنك لم تقم بإضافة أي أصناف بعد. عد للقائمة واستكشف وجباتنا اللذيذة!' 
                : language === 'fr'
                ? 'Retournez au menu pour ajouter de délicieux burgers et boissons !'
                : 'Browse our menu of hot grilled burgers, crispy chicken, loaded sides and milkshakes to add them to your order.'}
            </p>
            <button
              onClick={onClose}
              className="px-10 py-5 rounded-full bg-brand-orange text-white text-xl font-bold hover:bg-brand-orange/90 glow-orange active-tactile transition duration-200 cursor-pointer"
              id="cart-go-back-shopping"
            >
              {language === 'ar' ? 'العودة للمنيو' : language === 'fr' ? 'Retourner au Menu' : 'Return to Menu'}
            </button>
          </div>
        ) : (
          // Items & Calc columns
          <div className="flex-1 flex flex-col gap-6 overflow-hidden" id="cart-with-items-view">
            
            {/* Scrollable list of cart items */}
            <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-4 pr-1" id="cart-items-scroller">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-brand-card rounded-3xl p-5 border border-white/5 flex items-center justify-between gap-5 relative"
                  id={`cart-item-${item.cartItemId}`}
                >
                  {/* Left: Thumbnail image */}
                  <div className="w-[110px] h-[110px] rounded-2xl overflow-hidden flex-shrink-0 border border-white/10">
                    <img
                      src={item.foodItem.image}
                      alt={item.foodItem.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Center: Details */}
                  <div className="flex-1 flex flex-col gap-1 pr-4" id={`cart-item-details-${item.cartItemId}`}>
                    <h4 className="text-2xl font-bold text-white tracking-tight leading-snug">
                      {item.foodItem.name}
                    </h4>
                    
                    {/* Selected size and extras summary */}
                    <div className="flex flex-col gap-1 text-sm text-gray-400 font-medium">
                      <span className="text-brand-orange font-bold uppercase tracking-wider text-xs">
                        {item.size.name} Size
                      </span>
                      {item.extras.length > 0 && (
                        <span className="text-brand-yellow font-medium leading-relaxed">
                          + {item.extras.map((ext) => ext.name).join(', ')}
                        </span>
                      )}
                      {item.specialInstructions && (
                        <span className="italic text-gray-500 line-clamp-1">
                          " {item.specialInstructions} "
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controls and Actions */}
                  <div className="flex items-center gap-12 flex-shrink-0" id={`cart-item-actions-${item.cartItemId}`}>
                    
                    {/* Controls row */}
                    <div className="flex items-center gap-4 bg-brand-navy rounded-full p-1 border border-white/5 shadow-inner">
                      <button
                        onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                        className="w-10 h-10 rounded-full bg-white/5 text-white flex items-center justify-center hover:bg-white/10 active-tactile text-lg"
                      >
                        <i className="fa-solid fa-minus text-xs"></i>
                      </button>
                      
                      <span className="text-xl font-extrabold text-white w-7 text-center font-mono">
                        {item.quantity}
                      </span>
                      
                      <button
                        onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                        className="w-10 h-10 rounded-full bg-brand-orange text-white flex items-center justify-center hover:bg-brand-orange/90 active-tactile text-lg"
                      >
                        <i className="fa-solid fa-plus text-xs"></i>
                      </button>
                    </div>

                    {/* Right Price details */}
                    <div className="text-right min-w-[100px]">
                      <span className="text-2xl font-bold text-white font-mono block">
                        ${(item.singleUnitPrice * item.quantity).toFixed(2)}
                      </span>
                      <span className="text-xs text-gray-500 font-mono">
                        (${item.singleUnitPrice.toFixed(2)} ea)
                      </span>
                    </div>

                    {/* Trash Button */}
                    <button
                      onClick={() => onRemoveItem(item.cartItemId)}
                      className="w-11 h-11 rounded-full bg-red-600/10 text-red-400 flex items-center justify-center border border-red-600/20 hover:bg-red-600/25 active-tactile transition duration-200 cursor-pointer"
                      id={`trash-btn-${item.cartItemId}`}
                    >
                      <i className="fa-solid fa-trash-can text-sm"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="border-t border-white/10 w-full" />

            {/* Order Summary Form column */}
            <div className="flex flex-col gap-4 pb-2" id="cart-pricing-details">
              
              {/* Promo code bar */}
              <div className="flex gap-3" id="promo-code-input-row">
                <input
                  type="text"
                  placeholder={t.promoPlaceholder}
                  disabled={appliedPromo !== null}
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  className={`flex-1 h-16 px-6 rounded-2xl bg-brand-card border text-lg uppercase tracking-wider focus:outline-none focus:border-brand-orange ${
                    appliedPromo 
                      ? 'border-brand-yellow/30 text-brand-yellow font-bold bg-brand-yellow/5' 
                      : 'border-white/10 text-white'
                  }`}
                  id="promo-input-field"
                />
                
                {appliedPromo ? (
                  <button
                    onClick={handleRemovePromo}
                    className="px-8 h-16 rounded-2xl bg-red-600/10 border border-red-600/30 text-red-400 font-bold hover:bg-red-600/20 active-tactile transition cursor-pointer"
                    id="remove-promo-btn"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    onClick={handleApplyPromo}
                    disabled={!promoCodeInput.trim()}
                    className={`px-8 h-16 rounded-2xl font-bold active-tactile transition-all cursor-pointer ${
                      promoCodeInput.trim() 
                        ? 'bg-brand-orange hover:bg-brand-orange/90 text-white shadow-md glow-orange' 
                        : 'bg-white/5 border border-white/10 text-white/30 cursor-not-allowed'
                    }`}
                    id="apply-promo-btn"
                  >
                    {t.apply}
                  </button>
                )}
              </div>

              {/* Promo messages */}
              {promoError && (
                <p className="text-red-400 text-sm font-semibold flex items-center gap-2 px-1" id="promo-error-msg">
                  <i className="fa-solid fa-circle-exclamation"></i> {promoError}
                </p>
              )}
              {promoSuccess && (
                <p className="text-brand-yellow text-sm font-semibold flex items-center gap-2 px-1" id="promo-success-msg">
                  <i className="fa-solid fa-circle-check"></i> {promoSuccess}
                </p>
              )}

              {/* Promo code tip banner */}
              {!appliedPromo && (
                <div className="bg-brand-orange/10 border border-brand-orange/20 rounded-xl p-3 flex items-center gap-2 text-brand-yellow text-xs font-semibold">
                  <span>💡 Tip: Try code <span className="font-mono bg-brand-orange/20 px-2 py-0.5 rounded text-white font-extrabold select-all">URBAN20</span> for 20% off your subtotal!</span>
                </div>
              )}

              {/* Core numbers box */}
              <div className="bg-brand-card rounded-3xl p-6 border border-white/5 flex flex-col gap-3 shadow-xl" id="summary-card-box">
                {/* Subtotal row */}
                <div className="flex justify-between items-center text-lg text-gray-400 font-semibold">
                  <span>{t.subtotal}</span>
                  <span className="font-mono text-white">${subtotal.toFixed(2)}</span>
                </div>

                {/* Discount row (conditional) */}
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center text-lg text-brand-yellow font-bold">
                    <span>{t.discount} {appliedPromo && `(${appliedPromo})`}</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {/* Tax row */}
                <div className="flex justify-between items-center text-lg text-gray-400 font-semibold">
                  <span>{t.tax}</span>
                  <span className="font-mono text-white">${tax.toFixed(2)}</span>
                </div>

                {/* Divider */}
                <div className="border-t border-white/10 my-1" />

                {/* Grand Total row */}
                <div className="flex justify-between items-center" id="grand-total-row">
                  <span className="text-2xl font-extrabold text-white uppercase tracking-wider">
                    {t.total}
                  </span>
                  <span className="text-4xl font-extrabold text-brand-orange tracking-tight font-mono" id="grand-total-price">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom bar for proceed */}
      {cart.length > 0 && (
        <div className="bg-brand-card border-t border-white/10 p-6 flex-shrink-0 z-30" id="cart-checkout-footer">
          <button
            onClick={() => onProceedToPayment(discountAmount, appliedPromo || '')}
            className="w-full bg-brand-orange hover:bg-red-600 text-white text-2xl font-bold flex items-center justify-between px-10 rounded-[40px] shadow-lg glow-orange active-tactile transition-all duration-300 cursor-pointer"
            style={{ height: '90px' }}
            id="proceed-payment-cta"
          >
            <div className="flex items-center gap-3">
              <i className="fa-solid fa-credit-card text-2xl"></i>
              <span>{t.proceedPayment}</span>
            </div>
            <span className="text-3xl font-extrabold" id="proceed-payment-price">
              ${grandTotal.toFixed(2)}
            </span>
          </button>
        </div>
      )}
    </motion.div>
  );
}
