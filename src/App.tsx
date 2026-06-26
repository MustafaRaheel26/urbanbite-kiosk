import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ActiveScreen, OrderType, Language, CartItem, FoodItem, PaymentMethod } from './types';
import AttractScreen from './components/AttractScreen';
import MenuScreen from './components/MenuScreen';
import CustomizationPopup from './components/CustomizationPopup';
import CartScreen from './components/CartScreen';
import PaymentScreen from './components/PaymentScreen';
import ConfirmationScreen from './components/ConfirmationScreen';

export default function App() {
  // Navigation & Core config
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('attract');
  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [language, setLanguage] = useState<Language>('en');

  // Shopping cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customizationItem, setCustomizationItem] = useState<FoodItem | null>(null);

  // checkout details
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountCode, setDiscountCode] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  // Auto-scaler for 1080x1920 kiosk display to fit the browser frame height perfectly
  const [scale, setScale] = useState(0.4); // Safe default starting scale

  useEffect(() => {
    const handleResize = () => {
      const containerHeight = window.innerHeight;
      const containerWidth = window.innerWidth;
      const kioskHeight = 1920;
      const kioskWidth = 1080;

      // If dimensions are extremely small or 0 (typical when loading inside unrendered iframes), use a safe default scale
      if (containerHeight < 100 || containerWidth < 100) {
        setScale(0.35);
        return;
      }

      // Scale down to fit whichever dimension is more constrained (with slight margins)
      const scaleH = (containerHeight - 40) / kioskHeight;
      const scaleW = (containerWidth - 40) / kioskWidth;
      
      // Ensure the scale is bounded and never goes below a readable 0.15, clamped at a maximum of 1
      const newScale = Math.max(0.15, Math.min(scaleH, scaleW, 1));
      setScale(newScale);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    // Extra safety: trigger resize after a short delay in case initial iframe measurements were 0
    const timeoutId = setTimeout(handleResize, 500);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  // Cart operations
  const handleAddToCart = (customizedItem: Omit<CartItem, 'cartItemId'>) => {
    // Generate a secure combination hash based on: foodItemId + sizeName + sorted extraIds
    const sortedExtraIds = [...customizedItem.extras].map((ext) => ext.id).sort().join('_');
    const hashId = `${customizedItem.foodItem.id}_size_${customizedItem.size.name}_extras_${sortedExtraIds}`;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.cartItemId === hashId);
      if (existingIndex > -1) {
        // Match found: update existing quantity
        const updated = [...prevCart];
        updated[existingIndex].quantity += customizedItem.quantity;
        return updated;
      } else {
        // No match: insert new cart entry
        return [...prevCart, { ...customizedItem, cartItemId: hashId }];
      }
    });
  };

  const handleUpdateQuantity = (cartItemId: string, change: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const nextQty = item.quantity + change;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0); // Purge items if quantity falls to 0
    });
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleClearAll = () => {
    setCart([]);
  };

  // Stepped flows
  const handleProceedToPayment = (discount: number, promo: string) => {
    setDiscountAmount(discount);
    setDiscountCode(promo);
    setActiveScreen('payment');
  };

  const handlePaymentSuccess = (method: PaymentMethod) => {
    // Generate unique physical-style receipt number #UR-XXXX
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    setOrderNumber(`UR-${randomDigits}`);
    setActiveScreen('confirmation');
  };

  const handleResetOrder = () => {
    setCart([]);
    setCustomizationItem(null);
    setDiscountAmount(0);
    setDiscountCode('');
    setOrderNumber('');
    setActiveScreen('attract');
  };

  // Math totals for bottom bar view on catalog screen
  const cartTotal = cart.reduce((acc, item) => acc + (item.singleUnitPrice * item.quantity), 0);

  return (
    <div 
      className="flex items-center justify-center min-h-screen bg-neutral-900 overflow-hidden w-screen relative" 
      id="kiosk-centering-viewport"
    >
      {/* Outer Glow Bezel framing the physical kiosk */}
      <div 
        style={{
          width: '1080px',
          height: '1920px',
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className="bg-brand-navy shadow-2xl rounded-[44px] overflow-hidden flex flex-col relative transition-transform duration-300 border-8 border-neutral-800 glow-orange/10 flex-shrink-0"
        id="physical-kiosk-frame"
      >
        {/* Dynamic Multi-Screen State Switcher */}
        <div className="w-full h-full relative" id="kiosk-screens-viewport">
          <AnimatePresence mode="wait">
            {activeScreen === 'attract' && (
              <motion.div
                key="attract-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              >
                <AttractScreen
                  orderType={orderType}
                  setOrderType={setOrderType}
                  language={language}
                  setLanguage={setLanguage}
                  onProceed={() => setActiveScreen('menu')}
                />
              </motion.div>
            )}

            {(activeScreen === 'menu' || activeScreen === 'cart') && (
              <motion.div
                key="menu-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              >
                <MenuScreen
                  language={language}
                  orderType={orderType}
                  cart={cart}
                  onOpenCustomization={(item) => setCustomizationItem(item)}
                  onViewCart={() => setActiveScreen('cart')}
                  onBackToWelcome={() => setActiveScreen('attract')}
                />
              </motion.div>
            )}

            {activeScreen === 'payment' && (
              <motion.div
                key="payment-screen"
                initial={{ opacity: 0, x: 200 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -200 }}
                className="w-full h-full"
              >
                <PaymentScreen
                  language={language}
                  orderTotal={Math.max(0, cartTotal - discountAmount + (Math.max(0, cartTotal - discountAmount) * 0.15))}
                  onPaymentSuccess={handlePaymentSuccess}
                  onBack={() => setActiveScreen('cart')}
                />
              </motion.div>
            )}

            {activeScreen === 'confirmation' && (
              <motion.div
                key="confirmation-screen"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              >
                <ConfirmationScreen
                  language={language}
                  orderType={orderType}
                  cart={cart}
                  discountAmount={discountAmount}
                  orderNumber={orderNumber}
                  onResetOrder={handleResetOrder}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Overlays / Popups */}
          <AnimatePresence>
            {customizationItem && (
              <CustomizationPopup
                item={customizationItem}
                language={language}
                onClose={() => setCustomizationItem(null)}
                onAddToCart={handleAddToCart}
              />
            )}

            {activeScreen === 'cart' && (
              <CartScreen
                cart={cart}
                language={language}
                orderType={orderType}
                onClose={() => setActiveScreen('menu')}
                onClearAll={handleClearAll}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onProceedToPayment={handleProceedToPayment}
              />
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
