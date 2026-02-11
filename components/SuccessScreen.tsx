
import React, { useEffect } from 'react';
import { CheckCircle2, Sparkles, PartyPopper, ShoppingBag, ArrowRight } from 'lucide-react';
import { StreetDogLogo, BRAND_ORANGE, safeHaptic } from '../App';

interface SuccessScreenProps {
  onClose: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({ onClose }) => {
  useEffect(() => {
    safeHaptic('success');
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-700">
      <div className="absolute inset-0 -z-10 opacity-5 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 rotate-12"><ShoppingBag className="w-32 h-32" /></div>
        <div className="absolute bottom-20 right-10 -rotate-12"><PartyPopper className="w-40 h-40" /></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[3]"><StreetDogLogo className="w-full" /></div>
      </div>

      <div className="relative mb-12">
        <div className="w-32 h-32 bg-orange-50 rounded-[3rem] flex items-center justify-center animate-bounce">
           <CheckCircle2 className="w-16 h-16 text-[#FF7800]" />
        </div>
        <div className="absolute -top-2 -right-2 bg-black p-2 rounded-full shadow-xl">
           <Sparkles className="w-6 h-6 text-[#FF7800] animate-pulse" />
        </div>
      </div>

      <h1 className="text-4xl font-black text-black uppercase italic tracking-tighter mb-4 leading-none">
        ГОТОВИМ ВАШ<br/><span className="text-[#FF7800]">STREET DOG!</span>
      </h1>
      
      <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em] mb-12 max-w-[200px]">
        Заказ успешно принят. Ожидайте звонка для подтверждения.
      </p>

      <div className="space-y-4 w-full max-w-xs">
        <button 
          onClick={onClose}
          className="w-full bg-black text-[#FF7800] py-6 rounded-[2rem] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 active:scale-95 transition-all shadow-2xl"
        >
          ВЕРНУТЬСЯ В БОТ <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="absolute bottom-12 text-[9px] font-black text-gray-200 uppercase tracking-widest">
        Street Dog Xorazm • 2025
      </div>
    </div>
  );
};

export default SuccessScreen;
