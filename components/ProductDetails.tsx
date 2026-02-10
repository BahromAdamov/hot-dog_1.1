
import React, { useState, useRef } from 'react';
import { Burger } from '../types';
import { X, Flame, Zap, ShoppingCart, Info, ImageOff, ChevronRight, Star } from 'lucide-react';

interface ProductDetailsProps {
  product: Burger;
  onClose: () => void;
  onAddToCart: (product: Burger) => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product, onClose, onAddToCart }) => {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const images = product.images.length > 0 ? product.images : [];

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const index = Math.round(scrollLeft / clientWidth);
      if (index !== currentImgIndex) setCurrentImgIndex(index);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in fade-in slide-in-from-bottom duration-500">
      <div className="absolute top-6 left-6 right-6 z-40 flex justify-between items-center pointer-events-none">
        <button onClick={onClose} className="pointer-events-auto bg-black/40 backdrop-blur-xl p-3 rounded-2xl text-white shadow-2xl active:scale-90 transition-all">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="relative h-[48vh] w-full bg-white overflow-hidden">
        {images.length > 0 ? (
          <>
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-10">
              <img src={images[currentImgIndex]} className="w-full h-full object-cover scale-150 blur-[60px]" />
            </div>
            <div ref={scrollRef} onScroll={handleScroll} className="flex flex-row w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar relative z-10">
              {images.map((img, idx) => (
                <div key={idx} className="min-w-full h-full snap-center flex items-center justify-center p-8">
                  <img src={img} className="max-w-full max-h-full object-contain drop-shadow-[0_15px_35px_rgba(0,0,0,0.1)]" />
                </div>
              ))}
            </div>
            {images.length > 1 && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 flex gap-2 bg-black/5 backdrop-blur-md px-3 py-2 rounded-full">
                {images.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === currentImgIndex ? 'bg-[#FF7A00] w-6' : 'bg-black/20 w-1.5'}`} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200">
            <ImageOff className="w-20 h-20 opacity-10" />
          </div>
        )}
      </div>

      <div className="flex-grow bg-white -mt-10 rounded-t-[3.5rem] p-8 shadow-[0_-20px_60px_rgba(0,0,0,0.05)] relative z-30 flex flex-col">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-orange-50 text-[#FF7A00] text-[10px] font-black uppercase px-3 py-1 rounded-full border border-orange-100">{product.category}</span>
              {product.isHot && <span className="bg-red-50 text-red-600 text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1"><Flame className="w-3 h-3 fill-current"/> HOT</span>}
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">{product.name}</h2>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-black leading-tight">{product.price.toLocaleString()} <span className="text-[10px] uppercase font-bold text-gray-300">сум</span></p>
            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">{product.calories} ккал</span>
          </div>
        </div>

        <div className="space-y-6 flex-grow overflow-y-auto mb-6 no-scrollbar">
          <section>
            <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-3">О блюде</h4>
            <p className="text-gray-600 text-sm leading-relaxed font-medium">{product.description}</p>
          </section>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-4 rounded-[2rem] flex flex-col gap-1 border border-gray-100 shadow-sm">
              <Zap className="w-5 h-5 text-[#FF7A00]" />
              <span className="text-[10px] font-black uppercase mt-1">Быстрая готовка</span>
            </div>
            <div className="bg-white p-4 rounded-[2rem] flex flex-col gap-1 border border-gray-100 shadow-sm">
              <Star className="w-5 h-5 text-orange-500 fill-orange-500" />
              <span className="text-[10px] font-black uppercase mt-1">Лучший выбор</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => { onAddToCart(product); onClose(); }}
          className="w-full bg-black text-[#FF7A00] py-5 rounded-[2.5rem] font-black uppercase tracking-widest flex items-center justify-center gap-4 active:scale-95 transition-all shadow-2xl"
        >
          <ShoppingCart className="w-6 h-6" />
          В корзину
        </button>
      </div>
    </div>
  );
};

export default ProductDetails;
