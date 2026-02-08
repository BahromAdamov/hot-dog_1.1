
import React, { useState, useEffect, useMemo } from 'react';
import { GOOGLE_SHEET_CSV_URL, BACKEND_API_URL } from './constants';
import { Burger, CartItem } from './types';
import BurgerCard from './components/BurgerCard';
import ProductDetails from './components/ProductDetails';
import Cart from './components/Cart';
import Onboarding from './components/Onboarding';
import { ShoppingCart, Utensils, History, Search, RefreshCw } from 'lucide-react';

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        setHeaderColor: (color: string) => void;
        sendData: (data: string) => void;
        initData: string;
        initDataUnsafe: {
          user?: { id: number; first_name: string; last_name?: string; username?: string; };
        };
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
        showAlert: (message: string, callback?: () => void) => void;
      };
    };
  }
}

interface CustomerData {
  name: string;
  phone: string;
  address: string;
  orderType: 'pickup' | 'delivery';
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
  const [activeTab, setActiveTab] = useState<'menu' | 'cart'>('menu');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderComment, setOrderComment] = useState<string>('');
  const [customerData, setCustomerData] = useState<CustomerData>(() => {
    const saved = localStorage.getItem('sd_user');
    return saved ? JSON.parse(saved) : {
      name: window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || '',
      phone: '',
      address: '',
      orderType: 'pickup'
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
          const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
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
    window.Telegram?.WebApp?.ready();
    window.Telegram?.WebApp?.expand();
    window.Telegram?.WebApp?.setHeaderColor('#facc15');
  }, []);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    if (activeTab === 'cart' && cart.length > 0) {
      const isValid = customerData.name.length > 1 && customerData.phone.length > 5 && (customerData.orderType === 'pickup' || customerData.address.length > 5);
      tg.MainButton.setParams({
        text: isValid ? `ОФОРМИТЬ ЗАКАЗ: ${cartTotal.toLocaleString()} СУМ` : 'ЗАПОЛНИТЕ ВСЕ ПОЛЯ',
        color: isValid ? '#000000' : '#d1d5db',
        textColor: isValid ? '#facc15' : '#9ca3af',
        isVisible: true,
        isActive: isValid
      });
      const onOrder = () => handleCheckout();
      tg.MainButton.onClick(onOrder);
      return () => tg.MainButton.offClick(onOrder);
    } else {
      tg.MainButton.hide();
    }
  }, [activeTab, cart, customerData, cartTotal]);

  const handleCheckout = async () => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    tg.MainButton.showProgress(false);
    
    const summary = cart.map((i: CartItem) => `${i.name} x${i.quantity}`).join('\n');
    const type = customerData.orderType === 'pickup' ? '🏃 Самовывоз' : '🚚 Доставка';
    const message = `🍟 ЗАКАЗ STREET DOG\n\n${type}\n👤 ${customerData.name}\n📞 ${customerData.phone}\n${customerData.orderType === 'delivery' ? `📍 ${customerData.address}` : ''}\n\n🛒 Товары:\n${summary}\n\n💬: ${orderComment || '-'}\n💰 ИТОГО: ${cartTotal.toLocaleString()} сум`;

    const payload = { ...customerData, items: cart, total: cartTotal, message, initData: tg.initData };

    if (BACKEND_API_URL) {
      try {
        const res = await fetch(BACKEND_API_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
        if (res.ok) {
          tg.HapticFeedback.notificationOccurred('success');
          tg.showAlert("✅ Заказ принят! Скоро свяжемся.", () => tg.close());
          return;
        }
      } catch (e) {}
    }

    try {
      tg.sendData(JSON.stringify(payload));
      tg.HapticFeedback.notificationOccurred('success');
      setTimeout(() => tg.close(), 100);
    } catch (e) {
      tg.showAlert("Оформление доступно только через официальный бот Street Dog.");
      tg.MainButton.hideProgress();
    }
  };

  const addToCart = (p: Burger) => {
    setCart((prev: CartItem[]) => {
      const ex = prev.find((i: CartItem) => i.id === p.id);
      if (ex) return prev.map((i: CartItem) => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...p, quantity: 1 }];
    });
    window.Telegram?.WebApp?.HapticFeedback.impactOccurred('medium');
  };

  if (!isRegistered) return <Onboarding onConfirm={(d: { name: string; phone: string; address: string }) => {
    const newData: CustomerData = { ...customerData, ...d };
    setCustomerData(newData);
    localStorage.setItem('sd_user', JSON.stringify(newData));
    localStorage.setItem('sd_registered', 'true');
    setIsRegistered(true);
  }} />;

  return (
    <div className="min-h-screen pb-24 flex flex-col max-w-md mx-auto bg-gray-50 font-sans selection:bg-yellow-200">
      <header className="sticky top-0 z-30 bg-yellow-400 p-4 pt-6 rounded-b-[2.5rem] shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-2xl flex items-center justify-center shadow-lg transform rotate-3"><span className="text-yellow-400 font-black text-xl italic">S</span></div>
            <div>
              <h1 className="text-xl font-black text-black leading-none tracking-tight">STREET DOG</h1>
              <p className="text-[10px] font-bold text-black/60 uppercase tracking-widest">Xorazmda N1</p>
            </div>
          </div>
          <button onClick={() => { setActiveTab('cart'); window.Telegram?.WebApp?.HapticFeedback.impactOccurred('light'); }} className="relative bg-black p-2.5 rounded-2xl shadow-xl active:scale-90 transition-transform">
            <ShoppingCart className="w-5 h-5 text-yellow-400" />
            {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-yellow-400 animate-bounce">{cartCount}</span>}
          </button>
        </div>
        {activeTab === 'menu' && (
          <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
              <input type="text" placeholder="Поиск по меню..." value={searchQuery} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)} className="w-full bg-white rounded-2xl py-3.5 pl-11 pr-4 text-sm font-bold outline-none shadow-inner border-2 border-transparent focus:border-black/5 transition-all" />
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {['All', ...Array.from(new Set(products.map((p: Burger) => p.category)))].map((cat: string) => (
                <button key={cat} onClick={() => { setSelectedCategory(cat); window.Telegram?.WebApp?.HapticFeedback.impactOccurred('light'); }} className={`whitespace-nowrap px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm ${selectedCategory === cat ? 'bg-black text-yellow-400 scale-105' : 'bg-white/60 text-gray-700 hover:bg-white'}`}>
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
            <RefreshCw className="w-12 h-12 animate-spin mb-4 text-yellow-500" />
            <span className="text-[10px] font-black uppercase tracking-widest italic">Разогреваем гриль...</span>
          </div>
        ) : activeTab === 'menu' ? (
          <div className="grid grid-cols-2 gap-4 animate-in fade-in zoom-in-95 duration-500">
            {products.filter((p: Burger) => (selectedCategory === 'All' || p.category === selectedCategory) && p.name.toLowerCase().includes(searchQuery.toLowerCase())).map((p: Burger) => (
              <BurgerCard key={p.id} burger={p} onAddToCart={addToCart} onClick={setSelectedProduct} />
            ))}
          </div>
        ) : (
          <div className="animate-in slide-in-from-right-10 duration-300">
            <Cart 
              items={cart} 
              onUpdateQuantity={(id: string, d: number) => { 
                setCart((prev: CartItem[]) => prev.map((i: CartItem) => i.id === id ? {...i, quantity: Math.max(0, i.quantity + d)} : i).filter((i: CartItem) => i.quantity > 0)); 
                window.Telegram?.WebApp?.HapticFeedback.impactOccurred('light'); 
              }}
              customerData={customerData}
              onCustomerDataChange={(f: string, v: string) => setCustomerData((p: CustomerData) => ({...p, [f]: v}))}
              comment={orderComment}
              onCommentChange={setOrderComment}
            />
          </div>
        )}
      </main>

      {selectedProduct && <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToCart={addToCart} />}

      <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-white/80 backdrop-blur-xl border-t border-gray-100 px-6 py-5 flex justify-between rounded-t-[3.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <NavBtn active={activeTab === 'menu'} onClick={() => { setActiveTab('menu'); window.Telegram?.WebApp?.HapticFeedback.impactOccurred('light'); }} icon={<Utensils />} label="Меню" />
        <NavBtn active={activeTab === 'cart'} onClick={() => { setActiveTab('cart'); window.Telegram?.WebApp?.HapticFeedback.impactOccurred('light'); }} icon={<ShoppingCart />} label="Корзина" badge={cartCount} />
        <NavBtn active={false} onClick={() => window.Telegram?.WebApp?.showAlert("История заказов скоро будет доступна!")} icon={<History />} label="Заказы" />
      </nav>
    </div>
  );
};

const NavBtn: React.FC<NavBtnProps> = ({ active, onClick, icon, label, badge }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1.5 relative transition-all active:scale-90 ${active ? 'text-black' : 'text-gray-300'}`}>
    <div className={`p-2 rounded-2xl transition-all ${active ? 'bg-yellow-400 shadow-lg scale-110' : ''}`}>
      {React.cloneElement(icon, { className: `w-5 h-5` })}
    </div>
    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
    {badge !== undefined && badge > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">{badge}</span>}
  </button>
);

export default App;
