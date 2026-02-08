
import React, { useState } from 'react';
import { User, Phone, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

interface OnboardingProps {
  onConfirm: (data: { name: string; phone: string; address: string }) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onConfirm }) => {
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  
  const [data, setData] = useState({
    name: tgUser ? `${tgUser.first_name} ${tgUser.last_name || ''}`.trim() : '',
    phone: '',
    address: ''
  });

  const [step, setStep] = useState(1);

  const isStep1Valid = data.name.trim().length >= 2;
  const isStep2Valid = data.phone.trim().length >= 6;

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in fade-in duration-500">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-yellow-400 rounded-b-[4rem] -z-10 overflow-hidden">
        <div className="absolute top-20 -right-20 w-64 h-64 bg-yellow-300 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-40 -left-20 w-48 h-48 bg-yellow-500 rounded-full blur-2xl opacity-30" />
      </div>

      <div className="flex-grow flex flex-col items-center justify-center px-8 text-center pt-20">
        <div className="w-24 h-24 bg-black rounded-[2.5rem] flex items-center justify-center mb-8 shadow-2xl animate-bounce">
          <Sparkles className="w-10 h-10 text-yellow-400" />
        </div>
        
        <h1 className="text-4xl font-black text-black leading-tight mb-4 tracking-tighter">
          ДОБРО ПОЖАЛОВАТЬ В <span className="text-white">STREET DOG</span>
        </h1>
        <p className="text-gray-600 font-bold text-sm uppercase tracking-widest mb-12">
          Лучшие бургеры Хорезма ждут тебя
        </p>

        <div className="w-full bg-white p-8 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-gray-50">
          {step === 1 ? (
            <div className="space-y-6 animate-in slide-in-from-right duration-300">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-left ml-4">Твоё имя</p>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-500" />
                  <input
                    type="text"
                    value={data.name}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                    placeholder="Как тебя зовут?"
                    className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-yellow-400 transition-all"
                  />
                </div>
              </div>
              <button
                disabled={!isStep1Valid}
                onClick={() => setStep(2)}
                className="w-full bg-black text-yellow-400 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl disabled:opacity-30 active:scale-95 transition-all"
              >
                Далее
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-right duration-300">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-left ml-4">Твой номер телефона</p>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-500" />
                  <input
                    type="tel"
                    value={data.phone}
                    onChange={(e) => setData({ ...data, phone: e.target.value })}
                    placeholder="+998"
                    className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-yellow-400 transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-left ml-4">Адрес (необязательно)</p>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-500" />
                  <input
                    type="text"
                    value={data.address}
                    onChange={(e) => setData({ ...data, address: e.target.value })}
                    placeholder="Куда везти заказы?"
                    className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold border-none outline-none focus:ring-2 focus:ring-yellow-400 transition-all"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="w-1/3 bg-gray-100 text-gray-400 py-4 rounded-2xl font-black uppercase text-[10px] active:scale-95 transition-all"
                >
                  Назад
                </button>
                <button
                  disabled={!isStep2Valid}
                  onClick={() => onConfirm(data)}
                  className="flex-grow bg-black text-yellow-400 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl disabled:opacity-30 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  За покупками <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <p className="p-8 text-[9px] text-center text-gray-400 font-bold uppercase tracking-widest leading-relaxed">
        Мы сохраним эти данные только для того, чтобы быстрее обрабатывать твои заказы в STREET DOG.
      </p>
    </div>
  );
};

export default Onboarding;
