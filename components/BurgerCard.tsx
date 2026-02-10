
import React, { useState } from 'react';
import { Burger } from '../types';
import { Plus, Flame, Star, Coffee, UtensilsCrossed, ImageOff } from 'lucide-react';

interface BurgerCardProps {
  burger: Burger;
  onAddToCart: (burger: Burger) => void;
  onClick: (burger: Burger) => void;
}

const BRAND_ORANGE = '#FF7800';

const BurgerCard: React.FC<BurgerCardProps> = ({ burger, onAddToCart, onClick }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);

  const getIcon = () => {
    switch (burger.category) {
      case 'Burgers': return <UtensilsCrossed className="w-3 h-3" style={{ color: BRAND_ORANGE }} />;
      case 'Hot Dogs': return <Flame className="w-3 h-3 text-red-500" />;
      case 'Drinks': return <Coffee className="w-3 h-3 text-blue-500" />;
      default: return <Star className="w-3 h-3 text-orange-500" />;
    }
  };

  return (
    <div 
      onClick={() => onClick(burger)}
      className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all active:scale-95 hover:shadow-md duration-300"
    >
      <div className="relative h-36 overflow-hidden bg-white">
        {imgLoading && !imgError && (
          <div className="absolute inset-0 bg-white animate-pulse flex items-center justify-center">
            <UtensilsCrossed className="w-8 h-8 text-gray-100" />
          </div>
        )}
        
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-white text-gray-200">
            <ImageOff className="w-8 h-8 mb-1" />
            <span className="text-[8px] font-bold uppercase">Нет фото</span>
          </div>
        ) : (
          <img 
            src={burger.images[0]} 
            alt={burger.name} 
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoading(false)}
            onError={() => { setImgError(true); setImgLoading(false); }}
            className={`w-full h-full object-contain p-2 transition-all duration-500 ${imgLoading ? 'opacity-0' : 'opacity-100 group-hover:scale-110'}`}
          />
        )}
        
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-2 py-1 rounded-xl flex items-center gap-1.5 shadow-sm border border-white/50">
          {getIcon()}
          <span className="text-[9px] font-black uppercase tracking-tight text-gray-700">{burger.category}</span>
        </div>

        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {burger.isHot && (
            <div className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-lg shadow-lg uppercase">HOT</div>
          )}
          {burger.isNew && (
            <div className="text-black text-[8px] font-black px-2 py-0.5 rounded-lg shadow-lg uppercase tracking-tighter" style={{ backgroundColor: BRAND_ORANGE }}>NEW</div>
          )}
        </div>
      </div>
      
      <div className="p-3.5 flex flex-col flex-grow bg-white">
        <h3 className="font-bold text-gray-800 text-sm leading-tight mb-1 line-clamp-1">{burger.name}</h3>
        <p className="text-[10px] text-gray-400 line-clamp-2 mb-3 flex-grow leading-relaxed">{burger.description}</p>
        
        <div className="flex items-center justify-between mt-auto">
          <span className="font-black text-black text-sm">{burger.price.toLocaleString()} <span className="text-[10px] text-gray-400">сум</span></span>
          <button 
            onClick={(e) => { e.stopPropagation(); onAddToCart(burger); }}
            className="text-black p-2.5 rounded-2xl transition-all shadow-lg active:scale-90"
            style={{ backgroundColor: BRAND_ORANGE }}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BurgerCard;
