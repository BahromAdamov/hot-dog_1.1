
import React from 'react';
import { CartItem } from '../types';
import { ShoppingBag, Minus, Plus, Trash2, MessageSquareText, User, Phone, MapPin, Truck, Store } from 'lucide-react';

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
    <div className="py-20 flex flex-col items-center text-gray-300">
      <ShoppingBag className="w-16 h-16 mb-4 opacity-10" />
      <p className="font-black uppercase text-sm tracking-widest">Корзина пуста</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      <div className="space-y-3">
        {items.map(i => (
          <div key={i.id} className="bg-white p-3 rounded-[1.5rem] flex items-center gap-4 shadow-sm border border-gray-50">
            <img src={i.images[0]} className="w-14 h-14 rounded-xl object-cover bg-gray-50" />
            <div className="flex-grow">
              <h4 className="font-bold text-xs">{i.name}</h4>
              <p className="font-black text-[11px] text-[#FF7A00]">{(i.price * i.quantity).toLocaleString()} сум</p>
            </div>
            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-xl">
              <button onClick={() => onUpdateQuantity(i.id, -1)} className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shadow-sm active:bg-gray-100">
                {i.quantity === 1 ? <Trash2 className="w-3 h-3 text-red-500" /> : <Minus className="w-3 h-3" />}
              </button>
              <span className="font-black text-xs w-4 text-center">{i.quantity}</span>
              <button onClick={() => onUpdateQuantity(i.id, 1)} className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shadow-sm active:bg-gray-100">
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-100 p-1 rounded-[2rem] flex gap-1">
        <button onClick={() => onCustomerDataChange('orderType', 'pickup')} className={`flex-1 py-3.5 rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2 transition-all ${customerData.orderType === 'pickup' ? 'bg-[#FF7A00] text-black shadow-lg' : 'text-gray-400'}`}>
          <Store className="w-4 h-4" /> Самовывоз
        </button>
        <button onClick={() => onCustomerDataChange('orderType', 'delivery')} className={`flex-1 py-3.5 rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2 transition-all ${customerData.orderType === 'delivery' ? 'bg-[#FF7A00] text-black shadow-lg' : 'text-gray-400'}`}>
          <Truck className="w-4 h-4" /> Доставка
        </button>
      </div>

      <div className="bg-white p-5 rounded-[2.5rem] shadow-sm space-y-4 border border-gray-50">
        <div className="relative group">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00]" />
          <input type="text" placeholder="Имя" value={customerData.name} onChange={e => onCustomerDataChange('name', e.target.value)} className="w-full bg-gray-50 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold outline-none focus:bg-white transition-all" />
        </div>
        <div className="relative group">
          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00]" />
          <input type="tel" placeholder="Номер телефона" value={customerData.phone} onChange={e => onCustomerDataChange('phone', e.target.value)} className="w-full bg-gray-50 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold outline-none focus:bg-white transition-all" />
        </div>
        {customerData.orderType === 'delivery' && (
          <div className="relative group animate-in slide-in-from-top-2">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FF7A00]" />
            <input type="text" placeholder="Адрес доставки" value={customerData.address} onChange={e => onCustomerDataChange('address', e.target.value)} className="w-full bg-gray-50 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold outline-none border-2 border-orange-50 focus:bg-white transition-all" />
          </div>
        )}
      </div>

      <div className="relative group">
        <MessageSquareText className="absolute left-4 top-4 w-4 h-4 text-gray-300 group-focus-within:text-[#FF7A00]" />
        <textarea placeholder="Пожелания к заказу..." value={comment} onChange={e => onCommentChange(e.target.value)} className="w-full bg-white rounded-[1.5rem] p-4 pl-11 text-sm font-medium outline-none border border-gray-100 min-h-[100px] focus:shadow-inner transition-all" />
      </div>

      <div className="bg-black text-white p-6 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10"><ShoppingBag className="w-24 h-24" /></div>
        <div className="flex justify-between text-[10px] font-black uppercase text-gray-500 mb-2">
          <span>Сумма товаров</span>
          <span className="text-[#FF7A00]">{total.toLocaleString()} сум</span>
        </div>
        <div className="flex justify-between items-center border-t border-white/10 pt-4">
          <span className="font-black uppercase tracking-widest">Итого</span>
          <span className="text-2xl font-black text-[#FF7A00]">{total.toLocaleString()} <span className="text-[10px]">СУМ</span></span>
        </div>
      </div>
    </div>
  );
};

export default Cart;
