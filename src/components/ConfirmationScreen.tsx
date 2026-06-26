import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Language, OrderType } from '../types';
import { TRANSLATIONS } from '../data';

interface ConfirmationScreenProps {
  language: Language;
  orderType: OrderType;
  cart: CartItem[];
  discountAmount: number;
  orderNumber: string;
  onResetOrder: () => void;
}

export default function ConfirmationScreen({
  language,
  orderType,
  cart,
  discountAmount,
  orderNumber,
  onResetOrder
}: ConfirmationScreenProps) {
  const t = TRANSLATIONS[language];

  // Auto-return counter state (30 seconds)
  const [returnTimer, setReturnTimer] = useState(30);
  
  // Kitchen preparation countdown (starts at 12:00)
  const [prepSeconds, setPrepSeconds] = useState(720); // 12 minutes in seconds
  
  // Printed receipt modal toggle
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Auto-return countdown interval
  useEffect(() => {
    const interval = setInterval(() => {
      setReturnTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onResetOrder();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onResetOrder]);

  // Kitchen countdown interval
  useEffect(() => {
    const interval = setInterval(() => {
      setPrepSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Format preparation time (MM:SS)
  const formattedPrepTime = useMemo(() => {
    const mins = Math.floor(prepSeconds / 60);
    const secs = prepSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, [prepSeconds]);

  // Pricing calculations
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.singleUnitPrice * item.quantity), 0);
  }, [cart]);

  const tax = useMemo(() => {
    return Math.max(0, subtotal - discountAmount) * 0.15;
  }, [subtotal, discountAmount]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal - discountAmount + tax);
  }, [subtotal, discountAmount, tax]);

  // Build falling confetti particle coordinates for visual feedback
  const confettiParticles = useMemo(() => {
    const colors = ['#ff5e14', '#ffc300', '#4ade80', '#60a5fa', '#f472b6'];
    return Array.from({ length: 40 }).map((_, idx) => ({
      id: idx,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: `${Math.random() * 12 + 8}px`,
      duration: `${Math.random() * 4 + 4}s`,
      rotate: `${Math.random() * 360}deg`,
    }));
  }, []);

  return (
    <div className="w-full h-full bg-brand-navy flex flex-col justify-between items-center px-8 relative overflow-hidden select-none" id="confirmation-screen-root">
      
      {/* Falling Confetti Layer */}
      <div className="absolute inset-x-0 top-0 h-full overflow-hidden pointer-events-none z-0">
        {confettiParticles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-sm opacity-85"
            style={{
              left: p.left,
              top: '-20px',
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              transform: `rotate(${p.rotate})`,
              animation: `fall ${p.duration} linear infinite`,
              animationDelay: p.delay
            }}
          />
        ))}
      </div>

      {/* Styled animation CSS injected locally for falling confetti */}
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(1920px) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>

      {/* Content Columns */}
      <div className="w-full flex-1 flex flex-col justify-center items-center gap-8 z-10 pt-16 pb-6 overflow-y-auto no-scrollbar" id="confirmation-main">
        
        {/* Animated Checkmark SVG */}
        <div className="relative flex items-center justify-center w-32 h-32 rounded-full bg-green-500/10 border-4 border-green-500/20" id="checkmark-anim-wrapper">
          <svg className="w-20 h-20 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              d="M5 13l4 4L19 7" 
              className="animate-draw-check"
              style={{
                strokeDasharray: 100,
                strokeDashoffset: 100,
                animation: 'drawCheck 0.6s ease-out forwards 0.2s'
              }}
            />
          </svg>
        </div>

        {/* Title & Order Number */}
        <div className="text-center" id="confirmation-titles">
          <h2 className="text-5xl font-extrabold text-white tracking-tight mb-2">
            {t.orderPlaced}
          </h2>
          <p className="text-2xl text-gray-400 font-medium mb-4">
            {t.orderNo}: <span className="text-brand-orange font-extrabold tracking-wide" id="kiosk-order-number">{orderNumber}</span>
          </p>
        </div>

        {/* Prep countdown box */}
        <div className="bg-brand-card rounded-3xl p-6 border border-white/5 text-center w-full max-w-[600px] shadow-xl glow-orange/5" id="prep-time-card">
          <p className="text-gray-400 text-lg font-medium mb-2">
            {t.readyMsg}
          </p>
          <div className="text-7xl font-extrabold text-brand-orange tracking-wider font-mono animate-pulse" id="prep-countdown-display">
            {formattedPrepTime}
          </div>
          <p className="text-xs text-gray-500 font-mono uppercase tracking-widest mt-2">
            Estimated Kitchen Preparation Queue
          </p>
        </div>

        {/* Short Order receipt summary */}
        <div className="bg-brand-card rounded-3xl p-6 border border-white/5 w-full max-w-[600px] flex flex-col gap-4 shadow-xl" id="confirmation-mini-receipt">
          <h4 className="text-lg font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">
            {language === 'ar' ? 'ملخص الفاتورة' : language === 'fr' ? 'Résumé' : 'Receipt Summary'}
          </h4>
          <div className="flex flex-col gap-2 overflow-y-auto max-h-[140px] no-scrollbar pr-1">
            {cart.map((item) => (
              <div key={item.cartItemId} className="flex justify-between items-center text-sm text-gray-400">
                <span className="line-clamp-1 flex-1 pr-4">
                  {item.quantity}x {item.foodItem.name} <span className="text-[11px] text-brand-orange">({item.size.name})</span>
                </span>
                <span className="font-mono text-white">${(item.singleUnitPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-white/10 pt-3 flex justify-between items-center font-bold text-lg text-white">
            <span>{language === 'ar' ? 'المدفوع إجمالاً' : language === 'fr' ? 'Total Payé' : 'Total Paid'}</span>
            <span className="text-2xl text-brand-yellow font-mono font-extrabold">${grandTotal.toFixed(2)}</span>
          </div>
        </div>

      </div>

      {/* Sticky Bottom Actions area with return countdown */}
      <div className="w-full bg-brand-card/70 border-t border-white/10 p-6 flex flex-col items-center gap-6 z-10 flex-shrink-0" id="confirmation-footer">
        
        {/* Return counter prompt */}
        <div className="text-gray-400 text-base font-semibold flex items-center gap-2" id="auto-return-banner">
          <i className="fa-solid fa-clock animate-spin text-brand-orange"></i>
          <span>
            {t.autoReturn} <span className="text-brand-orange font-bold font-mono">{returnTimer}</span> {t.seconds}
          </span>
        </div>

        {/* Buttons: Print and New Order */}
        <div className="w-full flex gap-4 max-w-[920px]" id="confirmation-action-row">
          
          {/* Print button */}
          <button
            onClick={() => setShowReceiptModal(true)}
            className="flex-1 bg-brand-card border-2 border-white/10 hover:border-white/20 text-white rounded-[40px] text-xl font-bold flex items-center justify-center gap-3 active-tactile transition cursor-pointer"
            style={{ height: '90px' }}
            id="print-receipt-btn"
          >
            <span className="text-2xl">🖨️</span>
            <span>{t.printReceipt}</span>
          </button>

          {/* New Order button */}
          <button
            onClick={onResetOrder}
            className="flex-1 bg-brand-orange hover:bg-red-600 text-white rounded-[40px] text-xl font-bold flex items-center justify-center gap-3 shadow-lg glow-orange active-tactile transition duration-200 cursor-pointer"
            style={{ height: '90px' }}
            id="new-order-btn"
          >
            <i className="fa-solid fa-rotate text-xl"></i>
            <span>{t.newOrder}</span>
          </button>
        </div>

        {/* Tagline footer */}
        <div className="text-center pb-2 text-gray-500 font-medium" id="confirmation-credit-footer">
          <p>{t.thankYou}</p>
        </div>
      </div>

      {/* 🧾 Interactive Physical Thermal Receipt Overlay */}
      <AnimatePresence>
        {showReceiptModal && (
          <div className="absolute inset-0 bg-black/85 z-50 flex items-center justify-center p-8 select-none" id="thermal-receipt-modal">
            
            {/* Backdrop click closer */}
            <div className="absolute inset-0" onClick={() => setShowReceiptModal(false)} />

            {/* Receipt container card */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="relative w-full max-w-[540px] bg-white text-neutral-900 rounded-lg shadow-2xl p-8 border border-gray-200 font-mono flex flex-col justify-between overflow-hidden z-50"
              id="printed-receipt-paper"
            >
              {/* Receipt tear edges decoration on top */}
              <div className="absolute top-0 inset-x-0 h-3 flex overflow-hidden">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div key={i} className="w-4 h-4 bg-brand-navy rounded-full -mt-2 flex-shrink-0" />
                ))}
              </div>

              {/* Receipt Body content */}
              <div className="text-center border-b border-dashed border-gray-400 pb-4 mt-2">
                <p className="text-2xl font-bold tracking-tight">URBANBITE</p>
                <p className="text-xs font-semibold">GRILL & GO FAST FOOD</p>
                <p className="text-xs">STORE #4028 - CLOUD RUN HIGHWAY</p>
                <p className="text-xs mt-1">TEL: 555-0192-3841</p>
                <p className="text-xs">DATE: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
              </div>

              {/* Order Info */}
              <div className="border-b border-dashed border-gray-400 py-4 text-sm flex flex-col gap-1">
                <div className="flex justify-between">
                  <span>ORDER ID:</span>
                  <span className="font-bold">{orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>TERMINAL:</span>
                  <span>KIOSK_PORTRAIT_01</span>
                </div>
                <div className="flex justify-between">
                  <span>TYPE:</span>
                  <span className="font-bold uppercase">{orderType}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="py-4 border-b border-dashed border-gray-400 flex flex-col gap-3 text-sm">
                <div className="flex justify-between text-xs font-bold text-gray-500">
                  <span>ITEM DESCRIPTION</span>
                  <span>TOTAL</span>
                </div>
                {cart.map((item) => (
                  <div key={item.cartItemId} className="flex flex-col">
                    <div className="flex justify-between font-semibold">
                      <span>{item.quantity}x {item.foodItem.name}</span>
                      <span>${(item.singleUnitPrice * item.quantity).toFixed(2)}</span>
                    </div>
                    <span className="text-[11px] text-gray-600 pl-4">
                      - {item.size.name} size (${item.singleUnitPrice.toFixed(2)} ea)
                    </span>
                    {item.extras.map((ext) => (
                      <span key={ext.id} className="text-[11px] text-gray-600 pl-4">
                        + {ext.name} (+${ext.price.toFixed(2)})
                      </span>
                    ))}
                    {item.specialInstructions && (
                      <span className="text-[11px] text-gray-500 italic pl-4">
                        * "{item.specialInstructions}"
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Subtotal, tax, discount */}
              <div className="py-4 border-b border-dashed border-gray-400 flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between">
                  <span>SUBTOTAL</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-bold text-red-600">
                    <span>DISCOUNT</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>TAX (15%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-dotted border-gray-400 pt-2">
                  <span>TOTAL</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Barcode representation */}
              <div className="py-6 flex flex-col items-center gap-2 text-center" id="receipt-barcode-wrapper">
                <div className="flex items-center justify-center gap-0.5 h-16 w-full px-4" id="simulated-barcode">
                  {/* Generated simulated barcode stripes */}
                  {[2, 1, 3, 1, 4, 2, 1, 3, 2, 4, 1, 3, 1, 2, 4, 2, 1, 3, 1, 4, 2, 1, 3, 2, 1].map((weight, i) => (
                    <div
                      key={i}
                      className="bg-neutral-900 h-full"
                      style={{ width: `${weight * 2}px` }}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold tracking-widest">{orderNumber}-SECURE</span>
              </div>

              {/* Footer messages inside receipt */}
              <div className="text-center text-[11px] border-t border-dashed border-gray-400 pt-4 flex flex-col gap-1">
                <p className="font-bold">THANK YOU FOR YOUR PATRONAGE!</p>
                <p>DO NOT THROW AWAY RECEIPT</p>
                <p>WATCH FOR THE ORDER DISPLAY MONITOR</p>
              </div>

              {/* Close receipt modal */}
              <button
                onClick={() => setShowReceiptModal(false)}
                className="mt-6 w-full h-12 rounded-xl bg-neutral-900 text-white font-bold text-sm hover:bg-neutral-800 transition active-tactile cursor-pointer"
                id="close-receipt-overlay-btn"
              >
                Close Receipt ✕
              </button>

              {/* Receipt tear edges decoration on bottom */}
              <div className="absolute bottom-0 inset-x-0 h-3 flex overflow-hidden">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div key={i} className="w-4 h-4 bg-brand-navy rounded-full mt-1 flex-shrink-0" />
                ))}
              </div>
            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
