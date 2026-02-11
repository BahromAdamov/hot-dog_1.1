
import React from 'react';
import { CartItem } from '../types';
import { ShoppingBag, Minus, Plus, Trash2, MessageSquareText, User, Phone, Store, MapPin, Truck, ChevronRight } from 'lucide-react';
import { BRAND_ORANGE } from '../App';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  customerData: {
    name: string;
    phone: string;
    address: string;
    orderType: 'pickup' | 'delivery';
  };
  onCustomerDataChange: (f: string, v: string) => void;
  comment: string;
  onCommentChange: (v: string) => void;
}

const Cart: React.FC<CartProps> = ({ items, onUpdateQuantity, customerData, onCustomerDataChange, comment, onCommentChange }) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) return (
    <div className="py-20 flex flex-col items-center text-gray-300 animate-in zoom-in-95 duration-500">
      <div className="w-24 h-24 bg-gray-50 rounded-[3rem] flex items-center justify-center mb-6">
        <ShoppingBag className="w-10 h-10 opacity-20" />
      </div>
      <p className="font-black uppercase text-xs tracking-[0.2em]">Ваша корзина пуста</p>
      <p className="text-[10px] font-bold mt-2 text-gray-200">Выберите что-нибудь вкусное!</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      <div className="flex items-center justify-between px-2 mb-2">
         <h2 className="text-xl font-black uppercase italic">Ваш заказ</h2>
         <span className="bg-orange-50 text-[#FF7A00] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">{items.length} ПОЗИЦИИ</span>
      </div>

      <div className="space-y-3">
        {items.map(i => (
          <div key={i.id} className="bg-white p-3 rounded-[2rem] flex items-center gap-4 shadow-sm border border-gray-50 group transition-all active:scale-98">
            <div className="relative shrink-0">
               <img src={i.images[0]} className="w-16 h-16 rounded-[1.5rem] object-cover bg-gray-50" />
               <span className="absolute -top-1 -right-1 bg-black text-[#FF7800] text-[8px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{i.quantity}</span>
            </div>
            <div className="flex-grow">
              <h4 className="font-bold text-sm tracking-tight leading-tight">{i.name}</h4>
              <p className="font-black text-[12px] text-[#FF7A00] mt-0.5">{(i.price * i.quantity).toLocaleString()} сум</p>
            </div>
            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl">
              <button onClick={() => onUpdateQuantity(i.id, -1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-xl shadow-sm active:bg-gray-100 transition-colors">
                {i.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-500" /> : <Minus className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => onUpdateQuantity(i.id, 1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-xl shadow-sm active:bg-gray-100 transition-colors">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-black p-5 rounded-[2.5rem] flex items-center justify-between border border-white/5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white/10 rounded-2xl">
             {customerData.orderType === 'delivery' ? (
                <Truck className="w-5 h-5 text-[#FF7A00]" />
              ) : (
                <Store className="w-5 h-5 text-[#FF7A00]" />
              )}
          </div>
          <div className="text-left">
             <p className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Способ получения</p>
             <h4 className="text-white font-bold text-sm">{customerData.orderType === 'delivery' ? 'Доставка курьером' : 'Самовывоз'}</h4>
          </div>
        </div>
        <div className="text-right">
           <p className="text-[8px] font-black text-[#FF7A00] uppercase tracking-tighter bg-white/5 px-2 py-1 rounded-lg">АКТИВНО</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm space-y-5 border border-gray-50">
        <div className="space-y-4">
          <div className="relative group">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00] transition-colors" />
            <input type="text" placeholder="Имя" value={customerData.name} onChange={e => onCustomerDataChange('name', e.target.value)} className="w-full bg-gray-50 rounded-xl py-4 pl-11 pr-4 text-sm font-bold outline-none border-2 border-transparent focus:border-orange-50 focus:bg-white transition-all" />
          </div>
          <div className="relative group">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00] transition-colors" />
            <input type="tel" placeholder="Номер телефона" value={customerData.phone} onChange={e => onCustomerDataChange('phone', e.target.value)} className="w-full bg-gray-50 rounded-xl py-4 pl-11 pr-4 text-sm font-bold outline-none border-2 border-transparent focus:border-orange-50 focus:bg-white transition-all" />
          </div>
          {customerData.orderType === 'delivery' && (
            <div className="relative group animate-in slide-in-from-top-2">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00] transition-colors" />
              <input type="text" placeholder="Адрес доставки" value={customerData.address} onChange={e => onCustomerDataChange('address', e.target.value)} className="w-full bg-gray-50 rounded-xl py-4 pl-11 pr-4 text-sm font-bold outline-none border-2 border-transparent focus:border-orange-50 focus:bg-white transition-all" />
            </div>
          )}
        </div>
      </div>

      <div className="relative group">
        <MessageSquareText className="absolute left-4 top-4 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00]" />
        <textarea placeholder="Пожелания к заказу (соус, аллергия и т.д.)..." value={comment} onChange={e => onCommentChange(e.target.value)} className="w-full bg-white rounded-[2rem] p-5 pl-11 text-sm font-medium outline-none border border-gray-100 min-h-[120px] focus:shadow-inner transition-all focus:border-orange-100" />
      </div>

      <div className="bg-gradient-to-br from-black to-zinc-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><ShoppingBag className="w-40 h-40 -rotate-12 translate-x-10 -translate-y-10" /></div>
        
        <div className="space-y-3 mb-6 relative z-10">
          <div className="flex justify-between text-[10px] font-black uppercase text-gray-400 tracking-widest">
            <span>Стоимость</span>
            <span className="text-white">{total.toLocaleString()} сум</span>
          </div>
          <div className="flex justify-between text-[10px] font-black uppercase text-gray-400 tracking-widest">
            <span>Доставка</span>
            <span className="text-green-500">{customerData.orderType === 'delivery' ? 'Расчет при звонке' : 'Бесплатно'}</span>
          </div>
        </div>

        <div className="flex justify-between items-center border-t border-white/10 pt-6 relative z-10">
          <div className="flex flex-col">
            <span className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-500 leading-none mb-1">К оплате</span>
            <span className="text-3xl font-black text-[#FF7A00] tracking-tighter">{total.toLocaleString()} <span className="text-xs uppercase">сум</span></span>
          </div>
          <div className="p-3 bg-[#FF7A00] text-black rounded-2xl shadow-xl animate-pulse">
            <ChevronRight className="w-6 h-6" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
