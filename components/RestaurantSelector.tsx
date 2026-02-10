
import React from 'react';
import { MapPin, Clock, ChevronRight, Navigation, Phone } from 'lucide-react';
import { StreetDogLogo, Restaurant } from '../App';

interface RestaurantSelectorProps {
  onSelect: (restaurant: Restaurant) => void;
}

const BRAND_ORANGE = '#FF7800';

const LOCATIONS: Restaurant[] = [
  {
    id: 'branch_1',
    name: 'STREET DOG 1',
    address: 'ул. Аль-Хоразмий 71',
    phone: '+998 91 996-40-40'
  },
  {
    id: 'branch_2',
    name: 'STREET DOG 2',
    address: 'ул. Хонка 175',
    phone: '+998 97 288-40-40'
  }
];

const RestaurantSelector: React.FC<RestaurantSelectorProps> = ({ onSelect }) => {
  return (
    <div className="fixed inset-0 z-[90] bg-white flex flex-col animate-in fade-in duration-500 overflow-hidden">
      <div className="p-8 pt-12 rounded-b-[4rem] shadow-xl text-center" style={{ backgroundColor: BRAND_ORANGE }}>
        <StreetDogLogo className="w-32 h-20 text-white mx-auto drop-shadow-xl mb-4" />
        <h2 className="text-2xl font-black text-black uppercase italic tracking-tighter mb-1">Выберите ресторан</h2>
        <p className="text-[10px] font-black text-black/60 uppercase tracking-widest">Где вам удобнее забрать заказ?</p>
      </div>

      <div className="flex-grow p-6 flex flex-col gap-6 justify-center max-w-md mx-auto w-full">
        {LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            onClick={() => onSelect(loc)}
            className="group relative bg-white border-2 border-gray-100 p-6 rounded-[2.5rem] flex flex-col text-left gap-4 shadow-sm active:scale-95 active:border-[#FF7800] transition-all hover:shadow-xl hover:border-orange-100"
          >
            <div className="flex justify-between items-start">
              <div className="p-3 bg-orange-50 rounded-2xl group-active:bg-[#FF7800] transition-colors">
                <MapPin className="w-6 h-6 text-[#FF7800] group-active:text-white" />
              </div>
              <div className="flex items-center gap-1.5 bg-green-50 px-3 py-1 rounded-full">
                <Clock className="w-3 h-3 text-green-600" />
                <span className="text-[9px] font-black text-green-600 uppercase">Открыто</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-lg font-black text-gray-900 uppercase italic tracking-tight">{loc.name}</h3>
              <p className="text-xs font-medium text-gray-400 leading-relaxed">{loc.address}</p>
              {loc.phone && (
                <div className="flex items-center gap-1.5 mt-1 text-gray-400">
                  <Phone className="w-3 h-3" />
                  <span className="text-[10px] font-bold">{loc.phone}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mt-2 pt-4 border-t border-gray-50">
              <span className="text-[10px] font-black text-[#FF7800] uppercase tracking-widest flex items-center gap-2">
                Смотреть меню <ChevronRight className="w-3 h-3" />
              </span>
              <Navigation className="w-4 h-4 text-gray-200" />
            </div>
          </button>
        ))}
      </div>

      <div className="p-8 text-center">
        <p className="text-[9px] font-bold text-gray-300 uppercase tracking-[0.2em]">Street Dog Xorazm • 2025</p>
      </div>
    </div>
  );
};

export default RestaurantSelector;
