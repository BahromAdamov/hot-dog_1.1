
import React, { useState, useEffect, useMemo } from 'react';
import { GOOGLE_SHEET_CSV_URL, BACKEND_API_URL } from './constants';
import { Burger, CartItem } from './types';
import BurgerCard from './components/BurgerCard';
import ProductDetails from './components/ProductDetails';
import Cart from './components/Cart';
import Onboarding from './components/Onboarding';
import RestaurantSelector from './components/RestaurantSelector';
import OrderTypeSelector from './components/OrderTypeSelector';
import SuccessScreen from './components/SuccessScreen';
import { ShoppingCart, Utensils, History, Search, RefreshCw, MapPin, Store, Truck, Sparkles } from 'lucide-react';

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        setHeaderColor: (color: string) => void;
        setBackgroundColor: (color: string) => void;
        sendData: (data: string) => void;
        version: string;
        initData: string;
        initDataUnsafe: {
          user?: { id: number; first_name: string; last_name?: string; username?: string; };
        };
        isVersionAtLeast: (version: string) => boolean;
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
        };
        MainButton: {
          text: string;
          color: string;
          textColor: string;
          isVisible: boolean;
          isActive: boolean;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
          setParams: (params: any) => void;
          showProgress: (leaveActive: boolean) => void;
          hideProgress: () => void;
        };
        BackButton: {
          isVisible: boolean;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        showAlert: (message: string, callback?: () => void) => void;
        showConfirm: (message: string, callback?: (ok: boolean) => void) => void;
      };
    };
  }
}

export const BRAND_ORANGE = '#FF7800';

export const safeShowAlert = (message: string, callback?: () => void) => {
  const tg = window.Telegram?.WebApp;
  if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.2')) {
    tg.showAlert(message, callback);
  } else {
    alert(message);
    if (callback) callback();
  }
};

export const safeHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning') => {
  const tg = window.Telegram?.WebApp;
  if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.1')) {
    if (['light', 'medium', 'heavy'].includes(type)) {
      tg.HapticFeedback.impactOccurred(type as any);
    } else {
      tg.HapticFeedback.notificationOccurred(type as any);
    }
  }
};

export const StreetDogLogo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect x="28" y="5" width="67" height="14" rx="7" fill="currentColor" />
    <rect x="5" y="23" width="90" height="14" rx="7" fill="currentColor" />
    <rect x="5" y="41" width="67" height="14" rx="7" fill="currentColor" />
  </svg>
);

interface CustomerData {
  name: string;
  phone: string;
  address: string;
  orderType: 'pickup' | 'delivery' | null;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone?: string;
}

interface NavBtnProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactElement<{ className?: string }>;
  label: string;
  badge?: number;
}

const transformDriveUrl = (url: string): string => {
  if (!url) return '';
  const driveRegex = /(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)|docs\.google\.com\/file\/d\/)([\w-]+)/;
  const match = url.match(driveRegex);
  return match && match[1] ? `https://lh3.googleusercontent.com/d/${match[1]}` : url;
};

const App: React.FC = () => {
  const [isRegistered, setIsRegistered] = useState<boolean>(() => localStorage.getItem('sd_registered') === 'true');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [orderTypeChosen, setOrderTypeChosen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'menu' | 'cart'>('menu');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderComment, setOrderComment] = useState<string>('');
  const [orderSuccess, setOrderSuccess] = useState<boolean>(false);
  const [customerData, setCustomerData] = useState<CustomerData>(() => {
    const saved = localStorage.getItem('sd_user');
    return saved ? JSON.parse(saved) : {
      name: window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || '',
      phone: '',
      address: '',
      orderType: null
    };
  });

  const [products, setProducts] = useState<Burger[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Burger | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const cartTotal = useMemo(() => cart.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((sum: number, item: CartItem) => sum + item.quantity, 0), [cart]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${GOOGLE_SHEET_CSV_URL}&t=${Date.now()}`);
        const csv = await res.text();
        const rows = csv.split(/\r?\n/).slice(1);
        const parsed: Burger[] = rows.filter((r: string) => r.trim()).map((row: string, i: number) => {
          const cols = row.split(/,(?=(?:(?:[^!"]*"){2})*[^"]*$)/);
          return {
            id: (cols[0] || `${i}`).replace(/"/g, '').trim(),
            name: (cols[1] || '').replace(/"/g, '').trim(),
            description: (cols[2] || '').replace(/"/g, '').trim(),
            price: parseInt(cols[3]) || 0,
            images: (cols[4] || '').replace(/"/g, '').split(',').map((img: string) => transformDriveUrl(img.trim())),
            category: (cols[5] || 'Burgers').replace(/"/g, '').trim() as any,
            calories: parseInt(cols[6]) || 0,
            isHot: cols[7]?.trim().toUpperCase() === 'TRUE',
            isNew: cols[8]?.trim().toUpperCase() === 'TRUE'
          };
        });
        setProducts(parsed);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetchData();
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor(BRAND_ORANGE);
      if (tg.setBackgroundColor) tg.setBackgroundColor('#FFFFFF');
    }
  }, []);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    if (activeTab === 'cart' && cart.length > 0 && !orderSuccess) {
      const isDelivery = customerData.orderType === 'delivery';
      const isValid = customerData.name.length > 1 && 
                      customerData.phone.replace(/\D/g, '').length >= 7 &&
                      (!isDelivery || customerData.address.length > 5);
      
      tg.MainButton.setParams({
        text: isValid ? `ЗАКАЗАТЬ: ${cartTotal.toLocaleString()} СУМ` : (isDelivery && !customerData.address ? 'УКАЖИТЕ АДРЕС' : 'ЗАПОЛНИТЕ ПОЛЯ'),
        color: isValid ? '#000000' : '#d1d5db',
        textColor: isValid ? BRAND_ORANGE : '#9ca3af',
        isVisible: true,
        isActive: isValid
      });
      const onOrder = () => handleCheckout();
      tg.MainButton.onClick(onOrder);
      return () => tg.MainButton.offClick(onOrder);
    } else {
      tg.MainButton.hide();
    }
  }, [activeTab, cart, customerData, cartTotal, orderSuccess]);

  // Back Button Handling
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    if (activeTab === 'cart' || !!selectedProduct) {
      tg.BackButton.show();
      const onBack = () => {
        if (selectedProduct) {
          setSelectedProduct(null);
        } else {
          setActiveTab('menu');
        }
      };
      tg.BackButton.onClick(onBack);
      return () => tg.BackButton.offClick(onBack);
    } else {
      tg.BackButton.hide();
    }
  }, [activeTab, selectedProduct]);

  const handleCheckout = async () => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    tg.MainButton.showProgress(false);
    
    const summary = cart.map((i: CartItem) => `${i.name} x${i.quantity}`).join('\n');
    const typeLabel = customerData.orderType === 'delivery' ? '🚗 Доставка' : '🏃 Самовывоз';
    const addressLabel = customerData.orderType === 'delivery' ? `📍 Адрес: ${customerData.address}\n` : `📍 Филиал: ${selectedRestaurant?.name}\n`;
    
    const message = `🍟 ЗАКАЗ STREET DOG\n${typeLabel}\n${addressLabel}\n👤 ${customerData.name}\n📞 ${customerData.phone}\n\n🛒 Товары:\n${summary}\n\n💬: ${orderComment || '-'}\n💰 ИТОГО: ${cartTotal.toLocaleString()} сум`;

    const payload = { ...customerData, items: cart, total: cartTotal, message, initData: tg.initData, restaurant: selectedRestaurant };

    if (BACKEND_API_URL) {
      try {
        const res = await fetch(BACKEND_API_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
        if (res.ok) {
          safeHaptic('success');
          setOrderSuccess(true);
          return;
        }
      } catch (e) {}
    }

    try {
      tg.sendData(JSON.stringify(payload));
      safeHaptic('success');
      setOrderSuccess(true);
    } catch (e) {
      safeShowAlert("Оформление доступно только через официального бота Street Dog.");
      tg.MainButton.hideProgress();
    }
  };

  const addToCart = (p: Burger) => {
    setCart((prev: CartItem[]) => {
      const ex = prev.find((i: CartItem) => i.id === p.id);
      if (ex) return prev.map((i: CartItem) => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...p, quantity: 1 }];
    });
    safeHaptic('medium');
  };

  if (orderSuccess) return <SuccessScreen onClose={() => {
    const tg = window.Telegram?.WebApp;
    if (tg) tg.close();
  }} />;

  if (!isRegistered) return <Onboarding onConfirm={(d) => {
    const newData: CustomerData = { ...customerData, ...d };
    setCustomerData(newData);
    localStorage.setItem('sd_user', JSON.stringify(newData));
    localStorage.setItem('sd_registered', 'true');
    setIsRegistered(true);
  }} />;

  if (!selectedRestaurant) return <RestaurantSelector onSelect={(r) => {
    setSelectedRestaurant(r);
    safeHaptic('medium');
  }} />;

  if (!orderTypeChosen) return <OrderTypeSelector onSelect={(type, address) => {
    setCustomerData(prev => ({ ...prev, orderType: type, address: address || prev.address }));
    setOrderTypeChosen(true);
    safeHaptic('medium');
  }} />;

  return (
    <div className="min-h-screen pb-24 flex flex-col max-w-md mx-auto bg-white font-sans selection:bg-orange-100">
      <header className="sticky top-0 z-30 p-4 pt-6 rounded-b-[2.5rem] shadow-xl" style={{ backgroundColor: BRAND_ORANGE }}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <StreetDogLogo className="w-16 h-12 text-white drop-shadow-md" />
            <div className="flex flex-col">
              <h1 className="text-xl font-black text-black leading-[0.85] tracking-tighter uppercase italic">STREET<br/>DOG</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button onClick={() => { setSelectedRestaurant(null); setOrderTypeChosen(false); }} className="bg-black/20 p-2.5 rounded-xl text-white active:scale-90 transition-transform">
               <MapPin className="w-5 h-5" />
             </button>
             <button onClick={() => { setActiveTab('cart'); safeHaptic('light'); }} className="relative bg-black p-3 rounded-2xl shadow-xl active:scale-90 transition-transform">
              <ShoppingCart className="w-5 h-5 text-white" />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-white text-black text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#FF7800] animate-bounce">{cartCount}</span>}
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 px-3 py-2 bg-black/10 rounded-xl flex-grow mr-2 overflow-hidden">
             {customerData.orderType === 'delivery' ? <Truck className="w-3.5 h-3.5 text-black shrink-0" /> : <Store className="w-3.5 h-3.5 text-black shrink-0" />}
             <span className="text-[10px] font-black text-black uppercase truncate">
               {customerData.orderType === 'delivery' ? `Доставка: ${customerData.address}` : `Самовывоз: ${selectedRestaurant.name}`}
             </span>
          </div>
          <button onClick={() => setOrderTypeChosen(false)} className="text-[8px] font-black uppercase bg-black text-[#FF7800] px-3 py-2 rounded-lg shrink-0">ИЗМЕНИТЬ</button>
        </div>

        {activeTab === 'menu' && (
          <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
              <input type="text" placeholder="Найти бургер..." value={searchQuery} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)} className="w-full bg-white rounded-2xl py-3.5 pl-11 pr-4 text-sm font-bold outline-none shadow-inner border-2 border-transparent focus:border-black/5 transition-all" />
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {['All', ...Array.from(new Set(products.map((p: Burger) => p.category)))].map((cat: string) => (
                <button key={cat} onClick={() => { setSelectedCategory(cat); safeHaptic('light'); }} className={`whitespace-nowrap px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm ${selectedCategory === cat ? 'bg-black text-[#FF7800] scale-105' : 'bg-white/40 text-black font-bold hover:bg-white'}`}>
                  {cat === 'All' ? 'Все' : cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="p-4 flex-grow overflow-x-hidden">
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center text-gray-400 animate-pulse">
            <RefreshCw className="w-12 h-12 animate-spin mb-4 text-[#FF7800]" />
            <span className="text-[10px] font-black uppercase tracking-widest italic">Разогреваем...</span>
          </div>
        ) : activeTab === 'menu' ? (
          <div className="grid grid-cols-2 gap-4 animate-in fade-in zoom-in-95 duration-500">
            {products.filter((p: Burger) => (selectedCategory === 'All' || p.category === selectedCategory) && p.name.toLowerCase().includes(searchQuery.toLowerCase())).map((p: Burger) => (
              <BurgerCard key={p.id} burger={p} onAddToCart={addToCart} onClick={setSelectedProduct} />
            ))}
            {products.filter((p: Burger) => (selectedCategory === 'All' || p.category === selectedCategory) && p.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
               <div className="col-span-2 py-20 text-center text-gray-300">
                  <Search className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p className="text-[10px] font-black uppercase">Ничего не найдено</p>
               </div>
            )}
          </div>
        ) : (
          <div className="animate-in slide-in-from-right-10 duration-300">
            <Cart 
              items={cart} 
              onUpdateQuantity={(id: string, d: number) => { 
                setCart((prev: CartItem[]) => prev.map((i: CartItem) => i.id === id ? {...i, quantity: Math.max(0, i.quantity + d)} : i).filter((i: CartItem) => i.quantity > 0)); 
                safeHaptic('light'); 
              }}
              customerData={customerData as any}
              onCustomerDataChange={(f: string, v: string) => setCustomerData((p: any) => ({...p, [f]: v}))}
              comment={orderComment}
              onCommentChange={setOrderComment}
            />
          </div>
        )}
      </main>

      {selectedProduct && <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToCart={addToCart} />}

      <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-white/80 backdrop-blur-xl border-t border-gray-100 px-6 py-5 flex justify-between rounded-t-[3.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <NavBtn active={activeTab === 'menu'} onClick={() => { setActiveTab('menu'); safeHaptic('light'); }} icon={<Utensils />} label="Меню" />
        <NavBtn active={activeTab === 'cart'} onClick={() => { setActiveTab('cart'); safeHaptic('light'); }} icon={<ShoppingCart />} label="Корзина" badge={cartCount} />
        <NavBtn active={false} onClick={() => safeShowAlert("История заказов скоро будет!")} icon={<History />} label="Заказы" />
      </nav>
    </div>
  );
};

const NavBtn: React.FC<NavBtnProps> = ({ active, onClick, icon, label, badge }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1.5 relative transition-all active:scale-90 ${active ? 'text-black' : 'text-gray-300'}`}>
    <div className={`p-2 rounded-2xl transition-all ${active ? 'shadow-lg scale-110 text-white' : ''}`} style={active ? {backgroundColor: BRAND_ORANGE} : {}}>
      {React.cloneElement(icon, { className: `w-5 h-5` })}
    </div>
    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
    {badge !== undefined && badge > 0 && <span className="absolute -top-1 -right-1 bg-black text-[#FF7800] text-[8px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">{badge}</span>}
  </button>
);

export default App;
