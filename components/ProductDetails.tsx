
import React, { useState, useRef } from 'react';
import { Burger } from '../types';
import { X, Flame, Zap, ShoppingCart, Info, ImageOff, ChevronRight } from 'lucide-react';

interface ProductDetailsProps {
  product: Burger;
  onClose: () => void;
  onAddToCart: (product: Burger) => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product, onClose, onAddToCart }) => {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const images = product.images.length > 0 ? product.images : [];
  const hasImages = images.length > 0;

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const index = Math.round(scrollLeft / clientWidth);
      if (index !== currentImgIndex) {
        setCurrentImgIndex(index);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in fade-in slide-in-from-bottom duration-500">
      <div className="absolute top-6 left-6 right-6 z-40 flex justify-between items-center pointer-events-none">
        <button 
          onClick={onClose} 
          className="pointer-events-auto bg-black/40 backdrop-blur-xl p-3 rounded-2xl text-white shadow-2xl active:scale-90 transition-all"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="relative h-[48vh] w-full bg-gray-100 overflow-hidden">
        {hasImages ? (
          <>
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
              <img 
                src={images[currentImgIndex]} 
                alt="background-blur"
                className="w-full h-full object-cover scale-150 blur-[40px] opacity-40 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-100/50" />
            </div>
            
            <div 
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex flex-row w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar relative z-10"
              style={{ touchAction: 'pan-x', scrollBehavior: 'smooth' }}
            >
              {images.map((img: string, idx: number) => (
                <div 
                  key={idx} 
                  className="min-w-full h-full snap-center flex-shrink-0 flex items-center justify-center p-6"
                >
                  <img 
                    src={img} 
                    alt={`${product.name} ${idx + 1}`} 
                    className="max-w-full max-h-full object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x800?text=No+Image';
                    }}
                  />
                </div>
              ))}
            </div>

            {images.length > 1 && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 flex gap-2 bg-black/10 backdrop-blur-md px-3 py-2 rounded-full">
                {images.map((_: string, i: number) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentImgIndex ? 'bg-yellow-400 w-6' : 'bg-white/40 w-1.5'
                    }`}
                  />
                ))}
              </div>
            )}
            
            {images.length > 1 && currentImgIndex === 0 && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 animate-bounce-x opacity-40 pointer-events-none">
                <ChevronRight className="w-6 h-6 text-black" />
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
            <div className="bg-gray-100 p-8 rounded-[3rem] mb-4">
              <ImageOff className="w-16 h-16 opacity-20" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Фото скоро появятся</span>
          </div>
        )}
      </div>

      <div className="flex-grow bg-white -mt-10 rounded-t-[3.5rem] p-8 shadow-[0_-20px_60px_rgba(0,0,0,0.08)] relative z-30 flex flex-col">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-yellow-100 text-yellow-700 text-[10px] font-black uppercase px-3 py-1 rounded-full">{product.category}</span>
              {product.isHot && (
                <span className="bg-red-100 text-red-600 text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-current"/> Острое
                </span>
              )}
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight leading-none">{product.name}</h2>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-black leading-tight">
              {product.price.toLocaleString()} 
              <span className="text-[10px] uppercase ml-1 font-bold text-gray-400">сум</span>
            </p>
            <div className="flex items-center justify-end gap-1 text-gray-400 mt-1">
              <Info className="w-3 h-3" />
              <span className="text-[9px] font-bold uppercase tracking-widest">{product.calories} ккал</span>
            </div>
          </div>
        </div>

        <div className="space-y-6 flex-grow overflow-y-auto pr-2 mb-6 custom-scrollbar">
          <section>
            <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-3">О блюде</h4>
            <p className="text-gray-600 text-sm leading-relaxed font-medium">
              {product.description || "Наш уникальный рецепт, проверенный временем. Мы используем только отборные ингредиенты, чтобы каждый кусочек приносил удовольствие."}
            </p>
          </section>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-4 rounded-[2rem] border border-gray-100 flex flex-col gap-1">
              <Zap className="w-5 h-5 text-yellow-500" />
              <span className="text-[10px] font-black text-gray-800 uppercase mt-1">Скорость</span>
              <span className="text-[9px] text-gray-400 font-bold uppercase">10-15 мин</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-[2rem] border border-gray-100 flex flex-col gap-1">
              <StarIcon className="w-5 h-5 text-orange-500" />
              <span className="text-[10px] font-black text-gray-800 uppercase mt-1">Хит</span>
              <span className="text-[9px] text-gray-400 font-bold uppercase">Выбор Xorazm</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => {
            onAddToCart(product);
            onClose();
          }}
          className="w-full bg-black text-yellow-400 py-5 rounded-[2.5rem] font-black uppercase tracking-[0.1em] flex items-center justify-center gap-4 active:scale-95 transition-all shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] mb-2"
        >
          <ShoppingCart className="w-6 h-6" />
          В корзину
        </button>
      </div>
      
      <style>{`
        @keyframes bounce-x {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(10px); }
        }
        .animate-bounce-x {
          animation: bounce-x 1.5s infinite ease-in-out;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export default ProductDetails;
