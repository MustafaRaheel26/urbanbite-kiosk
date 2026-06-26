import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PaymentMethod, Language } from '../types';
import { TRANSLATIONS } from '../data';

interface PaymentScreenProps {
  language: Language;
  orderTotal: number;
  onPaymentSuccess: (method: PaymentMethod) => void;
  onBack: () => void;
}

export default function PaymentScreen({
  language,
  orderTotal,
  onPaymentSuccess,
  onBack
}: PaymentScreenProps) {
  const t = TRANSLATIONS[language];
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  
  // Card form states
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  // Processing animation loader
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Digital Wallet mock NFC status state
  const [nfcState, setNfcState] = useState<'idle' | 'scanning' | 'success'>('idle');

  // Automatically start scan animation when Wallet is selected
  useEffect(() => {
    if (selectedMethod === 'wallet') {
      setNfcState('scanning');
      const timer = setTimeout(() => {
        setNfcState('success');
      }, 3500);
      return () => clearTimeout(timer);
    } else {
      setNfcState('idle');
    }
  }, [selectedMethod]);

  // Simple card brand detection based on starting digits
  const cardBrand = useMemo(() => {
    const cleanNum = cardNumber.replace(/\D/g, '');
    if (cleanNum.startsWith('4')) return { brand: 'Visa', icon: 'fa-brands fa-cc-visa text-blue-400' };
    if (/^5[1-5]/.test(cleanNum)) return { brand: 'Mastercard', icon: 'fa-brands fa-cc-mastercard text-orange-400' };
    if (/^3[47]/.test(cleanNum)) return { brand: 'Amex', icon: 'fa-brands fa-cc-amex text-cyan-400' };
    return { brand: 'Unknown', icon: 'fa-solid fa-credit-card text-gray-400' };
  }, [cardNumber]);

  // Form formats
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const trimmed = value.substring(0, 16);
    // Format as 4-4-4-4
    const formatted = trimmed.match(/.{1,4}/g)?.join(' ') || trimmed;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.substring(0, 4);
    if (value.length > 2) {
      setExpiry(value.substring(0, 2) + '/' + value.substring(2));
    } else {
      setExpiry(value);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setCvv(value.substring(0, 4));
  };

  // Submit trigger
  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (selectedMethod === 'card' || selectedMethod === 'atm') {
      const newErrors: { [key: string]: string } = {};
      const cleanNum = cardNumber.replace(/\D/g, '');
      const cleanExp = expiry.replace(/\D/g, '');
      const cleanCvv = cvv.replace(/\D/g, '');

      if (cleanNum.length < 15) {
        newErrors.cardNumber = language === 'ar' ? 'رقم البطاقة غير صالح' : 'Invalid card number';
      }
      if (cleanExp.length < 4) {
        newErrors.expiry = language === 'ar' ? 'تاريخ انتهاء غير صالح' : 'Invalid expiry';
      } else {
        const month = parseInt(cleanExp.substring(0, 2));
        if (month < 1 || month > 12) {
          newErrors.expiry = language === 'ar' ? 'شهر غير صالح' : 'Invalid month';
        }
      }
      if (cleanCvv.length < 3) {
        newErrors.cvv = language === 'ar' ? 'رمز غير صالح' : 'Invalid CVV';
      }
      if (!cardName.trim()) {
        newErrors.cardName = language === 'ar' ? 'الاسم مطلوب' : 'Cardholder name is required';
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
    }

    // Trigger loader
    setErrors({});
    setIsProcessing(true);
    
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentSuccess(selectedMethod);
    }, 3000);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between bg-brand-navy relative overflow-hidden select-none" id="payment-screen-root">
      
      {/* Header bar */}
      <div className="h-[130px] w-full flex items-center justify-between px-8 bg-brand-card/90 border-b border-b-white/10 flex-shrink-0 z-20 shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-white transition active-tactile cursor-pointer"
            id="payment-back-btn"
          >
            <i className="fa-solid fa-arrow-left text-2xl"></i>
          </button>
          <span className="text-3xl font-extrabold text-white tracking-tight">
            {language === 'ar' ? 'إتمام الدفع' : language === 'fr' ? 'Paiement' : 'Checkout Terminal'}
          </span>
        </div>
        
        {/* Safe Badge */}
        <div className="flex items-center gap-2 text-brand-yellow font-bold text-lg bg-brand-yellow/10 px-5 py-2.5 rounded-full border border-brand-yellow/30">
          <i className="fa-solid fa-shield-halved"></i>
          <span className="uppercase text-sm tracking-wider font-mono">SECURE</span>
        </div>
      </div>

      {/* Main Form content - inner scrollable */}
      <div className="flex-1 w-full overflow-y-auto no-scrollbar px-8 py-6 flex flex-col gap-6" id="payment-main-scrollable">
        
        {/* Top titles */}
        <div className="text-center py-2" id="payment-screen-intro">
          <h2 className="text-4xl font-extrabold text-white tracking-tight mb-2">
            {t.payTitle}
          </h2>
          <p className="text-xl text-gray-400">
            {t.paySubtitle}
          </p>
        </div>

        {/* 2x2 Payment Grid (width 440px inside 1080px portrait canvas fits well) */}
        <div className="grid grid-cols-2 gap-4 max-w-[920px] mx-auto w-full" id="payment-methods-grid">
          
          {/* Method 1: Card */}
          <button
            onClick={() => setSelectedMethod('card')}
            className={`p-6 rounded-[28px] border-2 flex flex-col items-start justify-between h-[210px] transition-all duration-300 active-tactile cursor-pointer ${
              selectedMethod === 'card'
                ? 'bg-brand-orange/15 border-brand-orange text-white glow-orange scale-[1.02]'
                : 'bg-brand-card border-white/10 text-gray-300 hover:border-white/20'
            }`}
            id="payment-method-card"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-4xl">💳</span>
              {selectedMethod === 'card' && <i className="fa-solid fa-circle-check text-brand-orange text-2xl"></i>}
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-1 text-left">{t.card}</h4>
              <p className="text-sm text-gray-400 text-left leading-tight">{t.cardSub}</p>
            </div>
          </button>

          {/* Method 2: ATM */}
          <button
            onClick={() => setSelectedMethod('atm')}
            className={`p-6 rounded-[28px] border-2 flex flex-col items-start justify-between h-[210px] transition-all duration-300 active-tactile cursor-pointer ${
              selectedMethod === 'atm'
                ? 'bg-brand-orange/15 border-brand-orange text-white glow-orange scale-[1.02]'
                : 'bg-brand-card border-white/10 text-gray-300 hover:border-white/20'
            }`}
            id="payment-method-atm"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-4xl">🏧</span>
              {selectedMethod === 'atm' && <i className="fa-solid fa-circle-check text-brand-orange text-2xl"></i>}
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-1 text-left">{t.atm}</h4>
              <p className="text-sm text-gray-400 text-left leading-tight">{t.atmSub}</p>
            </div>
          </button>

          {/* Method 3: Wallet */}
          <button
            onClick={() => setSelectedMethod('wallet')}
            className={`p-6 rounded-[28px] border-2 flex flex-col items-start justify-between h-[210px] transition-all duration-300 active-tactile cursor-pointer ${
              selectedMethod === 'wallet'
                ? 'bg-brand-orange/15 border-brand-orange text-white glow-orange scale-[1.02]'
                : 'bg-brand-card border-white/10 text-gray-300 hover:border-white/20'
            }`}
            id="payment-method-wallet"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-4xl">📱</span>
              {selectedMethod === 'wallet' && <i className="fa-solid fa-circle-check text-brand-orange text-2xl"></i>}
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-1 text-left">{t.wallet}</h4>
              <p className="text-sm text-gray-400 text-left leading-tight">{t.walletSub}</p>
            </div>
          </button>

          {/* Method 4: Cash */}
          <button
            onClick={() => setSelectedMethod('cash')}
            className={`p-6 rounded-[28px] border-2 flex flex-col items-start justify-between h-[210px] transition-all duration-300 active-tactile cursor-pointer ${
              selectedMethod === 'cash'
                ? 'bg-brand-orange/15 border-brand-orange text-white glow-orange scale-[1.02]'
                : 'bg-brand-card border-white/10 text-gray-300 hover:border-white/20'
            }`}
            id="payment-method-cash"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-4xl">💵</span>
              {selectedMethod === 'cash' && <i className="fa-solid fa-circle-check text-brand-orange text-2xl"></i>}
            </div>
            <div>
              <h4 className="text-xl font-bold text-white mb-1 text-left">{t.cash}</h4>
              <p className="text-sm text-gray-400 text-left leading-tight">{t.cashSub}</p>
            </div>
          </button>
        </div>

        {/* Dynamic Inner Panels with slide downs */}
        <div className="w-full max-w-[920px] mx-auto mt-4" id="payment-dynamic-area">
          <AnimatePresence mode="wait">
            
            {/* Case A: Card Input Form */}
            {(selectedMethod === 'card' || selectedMethod === 'atm') && (
              <motion.form
                key="card-form"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                onSubmit={handlePaySubmit}
                className="bg-brand-card rounded-3xl p-8 border border-white/5 flex flex-col gap-5 shadow-xl"
                id="credit-card-form"
              >
                <h3 className="text-xl font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3">
                  <i className="fa-regular fa-credit-card mr-2 text-brand-orange"></i>
                  {selectedMethod === 'card' ? 'Credit / Debit details' : 'ATM Bank details'}
                </h3>

                {/* Card Number */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center justify-between">
                    <span>{t.cardNumber}</span>
                    <i className={cardBrand.icon + ' text-2xl'}></i>
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="•••• •••• •••• ••••"
                    className={`w-full h-[70px] rounded-2xl bg-brand-navy border px-6 text-xl text-white focus:outline-none focus:border-brand-orange font-mono tracking-widest ${
                      errors.cardNumber ? 'border-red-500' : 'border-white/15'
                    }`}
                    id="card-number-input"
                  />
                  {errors.cardNumber && <span className="text-red-400 text-sm font-bold">{errors.cardNumber}</span>}
                </div>

                {/* Expiry and CVV side by side */}
                <div className="grid grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{t.expiryDate}</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={handleExpiryChange}
                      placeholder="MM / YY"
                      className={`w-full h-[70px] rounded-2xl bg-brand-navy border px-6 text-xl text-white focus:outline-none focus:border-brand-orange font-mono text-center ${
                        errors.expiry ? 'border-red-500' : 'border-white/15'
                      }`}
                      id="expiry-input"
                    />
                    {errors.expiry && <span className="text-red-400 text-sm font-bold">{errors.expiry}</span>}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{t.cvv}</label>
                    <input
                      type="password"
                      value={cvv}
                      onChange={handleCvvChange}
                      placeholder="•••"
                      className={`w-full h-[70px] rounded-2xl bg-brand-navy border px-6 text-xl text-white focus:outline-none focus:border-brand-orange font-mono text-center ${
                        errors.cvv ? 'border-red-500' : 'border-white/15'
                      }`}
                      id="cvv-input"
                    />
                    {errors.cvv && <span className="text-red-400 text-sm font-bold">{errors.cvv}</span>}
                  </div>
                </div>

                {/* Cardholder Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{t.cardholderName}</label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="JOHN SMITH"
                    className={`w-full h-[70px] rounded-2xl bg-brand-navy border px-6 text-xl text-white focus:outline-none focus:border-brand-orange uppercase ${
                      errors.cardName ? 'border-red-500' : 'border-white/15'
                    }`}
                    id="card-name-input"
                  />
                  {errors.cardName && <span className="text-red-400 text-sm font-bold">{errors.cardName}</span>}
                </div>
              </motion.form>
            )}

            {/* Case B: Contactless scanner animation */}
            {selectedMethod === 'wallet' && (
              <motion.div
                key="wallet-form"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-brand-card rounded-3xl p-8 border border-white/5 flex flex-col items-center text-center gap-6 shadow-xl"
                id="contactless-scanner-panel"
              >
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  {language === 'ar' ? 'ضع الهاتف بالقرب من الشاشة' : language === 'fr' ? 'Présentez votre téléphone' : 'Hold Device Near Terminal'}
                </h3>
                
                {/* Immersive Contactless NFC Animation */}
                <div className="relative w-48 h-48 rounded-full bg-brand-orange/5 border-2 border-brand-orange/20 flex items-center justify-center mb-2" id="nfc-circle-container">
                  {/* Ripples */}
                  {nfcState === 'scanning' && (
                    <>
                      <div className="absolute inset-0 rounded-full border-4 border-brand-orange animate-ping opacity-25" />
                      <div className="absolute inset-4 rounded-full border-4 border-brand-orange animate-ping opacity-40 delay-300" />
                    </>
                  )}
                  
                  {/* Device icon */}
                  <div className="relative z-10 w-28 h-28 rounded-full bg-gradient-to-tr from-brand-orange to-red-500 text-white flex items-center justify-center shadow-lg glow-orange">
                    {nfcState === 'scanning' ? (
                      <i className="fa-solid fa-signal text-4xl rotate-90 animate-pulse"></i>
                    ) : (
                      <i className="fa-solid fa-circle-check text-5xl text-brand-yellow"></i>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <p className="text-xl font-bold text-white">
                    {nfcState === 'scanning' 
                      ? (language === 'ar' ? 'جاري الاتصال...' : language === 'fr' ? 'Connexion...' : 'NFC Terminal: Ready to Tap...') 
                      : (language === 'ar' ? 'تم التعرف بنجاح!' : language === 'fr' ? 'NFC Détecté !' : 'NFC Scanned Successfully!')}
                  </p>
                  <p className="text-sm text-gray-400">
                    {selectedMethod === 'wallet' ? 'Apple Pay, Google Pay, Samsung Pay' : 'Contactless payment'}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Case C: Pay at the Counter */}
            {selectedMethod === 'cash' && (
              <motion.div
                key="cash-form"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-brand-card rounded-3xl p-8 border border-white/5 flex flex-col items-center text-center gap-6 shadow-xl"
                id="counter-payment-panel"
              >
                <div className="w-24 h-24 rounded-full bg-brand-yellow/10 border border-brand-yellow/20 text-brand-yellow flex items-center justify-center">
                  <i className="fa-solid fa-receipt text-4xl"></i>
                </div>
                
                <div className="flex flex-col gap-2 max-w-[500px]">
                  <h3 className="text-2xl font-extrabold text-white">
                    {language === 'ar' ? 'ادفع عند الكاونتر' : language === 'fr' ? 'Réglez au Comptoir' : 'Pay at the Counter'}
                  </h3>
                  <p className="text-lg text-gray-400 leading-relaxed">
                    {t.counterPayMsg}
                  </p>
                  <div className="mt-2 p-4 rounded-xl bg-white/5 border border-white/10 text-brand-yellow text-sm font-semibold">
                    <span>💡 {language === 'ar' ? 'سوف نقوم بطباعة تذكرة طلبك لتأخذها للصراف.' : language === 'fr' ? 'Un ticket de caisse sera imprimé pour le comptoir.' : 'We will print out an active order ticket. Bring this ticket to the cash counter to complete payment.'}</span>
                  </div>
                </div>
              </motion.div>
            )}
            
          </AnimatePresence>
        </div>

        {/* Security badges row */}
        <div className="flex justify-center items-center gap-8 text-gray-400 text-sm font-medium py-4 border-t border-white/5 max-w-[920px] mx-auto w-full" id="payment-security-badges">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-lock text-brand-orange"></i>
            <span>{t.secure256}</span>
          </div>
          <div className="h-4 w-px bg-white/15" />
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-square-check text-brand-orange"></i>
            <span>{t.pci}</span>
          </div>
          <div className="h-4 w-px bg-white/15" />
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-shield-halved text-brand-orange"></i>
            <span>{t.secureSec}</span>
          </div>
        </div>

      </div>

      {/* Sticky Bottom Bar with amount & pay action button */}
      <div className="bg-brand-card border-t border-white/10 p-6 flex-shrink-0 z-30" id="payment-cta-footer">
        <button
          onClick={handlePaySubmit}
          disabled={isProcessing || (selectedMethod === 'wallet' && nfcState === 'scanning')}
          className={`w-full text-white text-2xl font-bold flex items-center justify-between px-10 rounded-[40px] shadow-lg glow-orange active-tactile transition-all duration-300 ${
            isProcessing || (selectedMethod === 'wallet' && nfcState === 'scanning')
              ? 'bg-brand-orange/50 cursor-not-allowed opacity-75'
              : 'bg-brand-orange hover:bg-red-600 cursor-pointer'
          }`}
          style={{ height: '90px' }}
          id="confirm-pay-cta-btn"
        >
          <div className="flex items-center gap-3">
            {isProcessing ? (
              <i className="fa-solid fa-circle-notch animate-spin text-2xl"></i>
            ) : (
              <i className="fa-solid fa-circle-check text-2xl"></i>
            )}
            <span>
              {isProcessing 
                ? (language === 'ar' ? 'جاري التحقق...' : language === 'fr' ? 'Traitement...' : 'Processing...') 
                : t.confirmPay}
            </span>
          </div>
          <span className="text-3xl font-extrabold" id="confirm-pay-price">
            ${orderTotal.toFixed(2)}
          </span>
        </button>
      </div>

    </div>
  );
}
