
import React, { useState } from 'react';
import { Truck, Store, ChevronRight, MapPin, Package, ArrowLeft, CheckCircle2, Search, Loader2, AlertCircle, MapPinned, LocateFixed, MessageSquare } from 'lucide-react';
import { StreetDogLogo, safeShowAlert, safeHaptic } from '../App';
import { GoogleGenAI } from "@google/genai";

interface OrderTypeSelectorProps {
  onSelect: (type: 'pickup' | 'delivery', address?: string) => void;
}

const BRAND_ORANGE = '#FF7800';

const OrderTypeSelector: React.FC<OrderTypeSelectorProps> = ({ onSelect }) => {
  const [view, setView] = useState<'selection' | 'address'>('selection');
  const [address, setAddress] = useState('');
  const [flatNumber, setFlatNumber] = useState('');
  const [deliveryComment, setDeliveryComment] = useState('');
  
  const [isChecking, setIsChecking] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formattedAddress, setFormattedAddress] = useState('');

  const handleDeliveryClick = () => {
    setView('address');
    safeHaptic('light');
  };

  const verifyAddress = async (manualAddress?: string, coords?: { lat: number, lng: number }) => {
    const targetAddress = manualAddress || address;
    if (!targetAddress && !coords) return;
    
    const apiKey = typeof process !== 'undefined' ? process.env.API_KEY : null;
    if (!apiKey) {
      console.error("API_KEY is not defined");
      return;
    }

    setIsChecking(true);
    setVerificationStatus('loading');
    
    try {
      const ai = new GoogleGenAI({ apiKey });
      
      let prompt = "";
      let locationConfig = { latLng: { latitude: 41.5503, longitude: 60.6308 } }; // Urgench default

      if (coords) {
        locationConfig = { latLng: { latitude: coords.lat, longitude: coords.lng } };
        prompt = `What is the exact street address at these coordinates in Urgench, Uzbekistan? Latitude: ${coords.lat}, Longitude: ${coords.lng}. Return ONLY the formatted address in Russian (Street name and House number). If outside Urgench, say "NOT_IN_URGENCH".`;
      } else {
        prompt = `Verify if this address exists in Urgench, Uzbekistan: "${targetAddress}". 
                   If it's a valid street or place, return ONLY the formatted address in Russian. 
                   If it's not found or too vague, say "NOT_FOUND".`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: locationConfig
          }
        },
      });

      const result = response.text?.trim() || '';
      
      if (result.includes("NOT_FOUND") || result.includes("NOT_IN_URGENCH")) {
        setVerificationStatus('error');
        safeHaptic('error');
        if (result.includes("NOT_IN_URGENCH")) {
           safeShowAlert("Извините, доставка работает только по городу Ургенч.");
        }
      } else {
        setFormattedAddress(result);
        setAddress(result); 
        setVerificationStatus('success');
        safeHaptic('success');
      }
    } catch (error) {
      console.error("Verification error:", error);
      setVerificationStatus('error');
    } finally {
      setIsChecking(false);
      setIsLocating(false);
    }
  };

  const handleGetLocation = () => {
    setIsLocating(true);
    setVerificationStatus('loading');
    safeHaptic('medium');

    if (!navigator.geolocation) {
      safeShowAlert("Геолокация не поддерживается вашим устройством.");
      setIsLocating(false);
      setVerificationStatus('idle');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        verifyAddress(undefined, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      },
      (err) => {
        console.error(err);
        safeShowAlert("Не удалось получить доступ к GPS. Введите адрес вручную.");
        setIsLocating(false);
        setVerificationStatus('idle');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleConfirmDelivery = () => {
    const finalAddressParts = [];
    finalAddressParts.push(address || formattedAddress);
    if (flatNumber) finalAddressParts.push(`кв. ${flatNumber}`);
    if (deliveryComment) finalAddressParts.push(`(${deliveryComment})`);
    
    const fullAddress = finalAddressParts.join(', ');
    if (fullAddress.trim().length > 5) {
      onSelect('delivery', fullAddress);
    }
  };

  return (
    <div className="fixed inset-0 z-[85] bg-white flex flex-col animate-in fade-in duration-500 overflow-hidden">
      <div className="p-8 pt-12 rounded-b-[4rem] shadow-xl text-center shrink-0" style={{ backgroundColor: BRAND_ORANGE }}>
        <StreetDogLogo className="w-24 h-16 text-white mx-auto drop-shadow-lg mb-4" />
        <h2 className="text-2xl font-black text-black uppercase italic tracking-tighter mb-1">
          {view === 'selection' ? 'Как получить заказ?' : 'Куда доставить?'}
        </h2>
        <p className="text-[10px] font-black text-black/60 uppercase tracking-widest italic">
          {view === 'selection' ? 'Выберите способ получения' : 'Укажите адрес доставки'}
        </p>
      </div>

      <div className="flex-grow p-8 flex flex-col gap-4 justify-start max-w-md mx-auto w-full overflow-y-auto no-scrollbar">
        {view === 'selection' ? (
          <div className="flex flex-col gap-6 justify-center h-full">
            <button
              onClick={() => onSelect('pickup')}
              className="group relative bg-white border-2 border-gray-100 p-8 rounded-[3rem] flex items-center gap-6 shadow-sm active:scale-95 active:border-[#FF7800] transition-all hover:shadow-2xl hover:border-orange-100"
            >
              <div className="p-5 bg-orange-50 rounded-[2rem] group-active:bg-[#FF7800] transition-colors shrink-0">
                <Store className="w-10 h-10 text-[#FF7800] group-active:text-white" />
              </div>
              <div className="flex-grow text-left">
                <h3 className="text-xl font-black text-gray-900 uppercase italic tracking-tight mb-1">Самовывоз</h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Забрать из ресторана</p>
              </div>
              <ChevronRight className="w-6 h-6 text-gray-200" />
            </button>

            <button
              onClick={handleDeliveryClick}
              className="group relative bg-white border-2 border-gray-100 p-8 rounded-[3rem] flex items-center gap-6 shadow-sm active:scale-95 active:border-[#FF7800] transition-all hover:shadow-2xl hover:border-orange-100"
            >
              <div className="p-5 bg-black rounded-[2rem] shrink-0">
                <Truck className="w-10 h-10 text-[#FF7800]" />
              </div>
              <div className="flex-grow text-left">
                <h3 className="text-xl font-black text-gray-900 uppercase italic tracking-tight mb-0.5">Доставка</h3>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Привезем по адресу</p>
                <p className="text-[9px] font-black text-[#FF7800] uppercase tracking-tighter bg-orange-50 inline-block px-2 py-0.5 rounded-lg">в радиусе 5км доставка 10.000 сум</p>
              </div>
              <ChevronRight className="w-6 h-6 text-gray-200" />
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300 py-4">
            <div className="relative group">
              <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4 mb-2 block flex justify-between">
                <span>Адрес (Улица, дом)</span>
                {isLocating && <span className="text-[#FF7800] animate-pulse">Определяем...</span>}
              </label>
              <div className="relative">
                <MapPin className={`absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${verificationStatus === 'success' ? 'text-green-500' : 'text-[#FF7800]'}`} />
                <input
                  autoFocus
                  type="text"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setVerificationStatus('idle');
                    setFormattedAddress('');
                  }}
                  placeholder="Введите улицу и дом..."
                  className={`w-full bg-gray-50 rounded-[2rem] py-6 pl-14 pr-24 text-sm font-bold border-2 transition-all shadow-inner outline-none ${verificationStatus === 'success' ? 'border-green-100 bg-green-50/30' : 'border-transparent focus:border-[#FF7800]'}`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button 
                    onClick={handleGetLocation}
                    disabled={isLocating || isChecking}
                    className="p-2.5 bg-orange-50 rounded-xl text-[#FF7800] active:scale-90 disabled:opacity-30 transition-all hover:bg-orange-100"
                  >
                    {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => verifyAddress()}
                    disabled={isChecking || isLocating || address.length < 3}
                    className="p-2.5 bg-black rounded-xl text-[#FF7800] active:scale-90 disabled:opacity-20 transition-all"
                  >
                    {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {verificationStatus === 'success' && (
                <div className="flex items-center gap-2 text-green-600 mt-2 px-4 animate-in fade-in slide-in-from-top-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <p className="text-[10px] font-bold uppercase">Адрес найден</p>
                </div>
              )}
              {verificationStatus === 'error' && (
                <div className="flex items-center gap-2 text-red-500 mt-2 px-4 animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <p className="text-[10px] font-bold uppercase leading-tight">Адрес не найден в Ургенче</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="relative">
                <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4 mb-2 block">Кв / Офис</label>
                <input
                  type="text"
                  value={flatNumber}
                  onChange={(e) => setFlatNumber(e.target.value)}
                  placeholder="№ квартиры или офиса"
                  className="w-full bg-gray-50 rounded-2xl py-4 px-6 text-sm font-bold border-2 border-transparent focus:border-[#FF7800] outline-none shadow-inner transition-all"
                />
              </div>

              <div className="relative">
                <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4 mb-2 block">Комментарий курьеру</label>
                <div className="relative">
                  <MessageSquare className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                  <input
                    type="text"
                    value={deliveryComment}
                    onChange={(e) => setDeliveryComment(e.target.value)}
                    placeholder="Подъезд, код домофона..."
                    className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold border-2 border-transparent focus:border-[#FF7800] outline-none shadow-inner transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-2 pb-8">
              <button 
                onClick={() => setView('selection')}
                className="w-1/4 bg-gray-100 text-gray-400 py-5 rounded-[2rem] font-black uppercase text-[10px] active:scale-95 transition-all flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button 
                disabled={address.trim().length <= 3 || isChecking || isLocating}
                onClick={handleConfirmDelivery}
                className={`flex-grow py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 disabled:opacity-30 transition-all flex items-center justify-center gap-2 ${verificationStatus === 'success' ? 'bg-green-600 text-white shadow-green-200' : 'bg-black text-[#FF7800]'}`}
              >
                {verificationStatus === 'success' ? 'Подтвердить заказ' : 'Продолжить'} <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 text-center space-y-4 shrink-0 bg-white">
        <div className="flex items-center justify-center gap-2 opacity-30">
          <Package className="w-4 h-4" />
          <div className="h-px w-8 bg-black" />
          <MapPin className="w-4 h-4" />
        </div>
        <p className="text-[9px] font-black text-gray-300 uppercase tracking-[0.2em]">Street Dog Xorazm • 2025</p>
      </div>
    </div>
  );
};

export default OrderTypeSelector;
