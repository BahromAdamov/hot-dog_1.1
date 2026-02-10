
import React, { useState } from 'react';
import { User, Phone, CheckCircle2, ShieldCheck, Share2 } from 'lucide-react';
import { StreetDogLogo } from '../App';

interface OnboardingProps {
  onConfirm: (data: { name: string; phone: string; address: string }) => void;
}

const BRAND_ORANGE = '#FF7800';

const Onboarding: React.FC<OnboardingProps> = ({ onConfirm }) => {
  const tg = window.Telegram?.WebApp;
  const tgUser = tg?.initDataUnsafe?.user;
  
  const [data, setData] = useState({
    name: tgUser ? `${tgUser.first_name} ${tgUser.last_name || ''}`.trim() : '',
    phone: '',
    address: ''
  });

  const [step, setStep] = useState<'name' | 'phone' | 'verifying'>('name');
  const [error, setError] = useState<string | null>(null);
  const [isManual, setIsManual] = useState(false);

  // Теперь принимаем любой международный формат (минимум 7 цифр)
  const validatePhone = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    return cleanPhone.length >= 7;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    // Если пользователь удалил всё, возвращаем +
    if (!value.startsWith('+')) value = '+' + value.replace(/\D/g, '');
    
    // Оставляем только плюс и цифры
    const filtered = '+' + value.slice(1).replace(/\D/g, '');
    setData({ ...data, phone: filtered });
    setError(null);
  };

  const handleRequestContact = () => {
    if (!tg) {
      setIsManual(true);
      return;
    }

    // Проверка версии: requestContact доступен с версии 6.9
    const isSupported = tg.isVersionAtLeast && tg.isVersionAtLeast('6.9');

    if (!isSupported) {
      setIsManual(true);
      tg.showAlert("Ваша версия Telegram не поддерживает автоматическую передачу номера. Пожалуйста, введите его вручную.");
      return;
    }

    try {
      // @ts-ignore
      tg.requestContact((res: any) => {
        if (res.status === 'sent' && res.response && res.response.contact) {
          const contact = res.response.contact;
          const phone = contact.phone_number.startsWith('+') ? contact.phone_number : `+${contact.phone_number}`;
          setData(prev => ({ ...prev, phone }));
          tg.HapticFeedback.notificationOccurred('success');
          proceedToVerification(phone);
        } else {
          setIsManual(true);
          tg.HapticFeedback.notificationOccurred('warning');
        }
      });
    } catch (err) {
      setIsManual(true);
    }
  };

  const proceedToVerification = (phoneToVerify: string) => {
    if (!validatePhone(phoneToVerify)) {
      setError('Введите корректный номер');
      tg?.HapticFeedback.notificationOccurred('error');
      return;
    }
    setStep('verifying');
    tg?.HapticFeedback.impactOccurred('medium');
    setTimeout(() => {
      tg?.HapticFeedback.notificationOccurred('success');
      onConfirm({ ...data, phone: phoneToVerify });
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in fade-in duration-500 overflow-hidden">
      {/* Секция с логотипом на оранжевом фоне */}
      <div className="absolute top-0 left-0 right-0 h-[55vh] flex flex-col items-center justify-center rounded-b-[6rem] -z-10 shadow-2xl" style={{ backgroundColor: BRAND_ORANGE }}>
        <div className="flex flex-col items-center gap-8 animate-in zoom-in-90 duration-700">
          <StreetDogLogo className="w-56 h-36 text-white drop-shadow-[0_20px_30px_rgba(0,0,0,0.15)]" />
          <div className="text-center">
            <h1 className="text-5xl font-black text-black leading-[0.8] tracking-tighter uppercase italic">STREET<br/>DOG</h1>
          </div>
        </div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center px-8 text-center pt-48">
        <div className="w-full bg-white p-8 rounded-[4rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] border border-gray-50 relative">
          {step === 'name' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4">Ваше имя</label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-[#FF7800] transition-colors" />
                  <input
                    type="text"
                    value={data.name}
                    onChange={(e) => { setData({ ...data, name: e.target.value }); setError(null); }}
                    placeholder="Введите имя..."
                    className="w-full bg-gray-50 rounded-2xl py-5 pl-14 pr-4 text-sm font-bold border-2 border-transparent focus:border-[#FF7800] outline-none transition-all shadow-inner"
                  />
                </div>
              </div>
              <button
                disabled={data.name.trim().length < 2}
                onClick={() => { setStep('phone'); tg?.HapticFeedback.impactOccurred('light'); }}
                className="w-full bg-black py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl active:scale-95 transition-all"
                style={{ color: BRAND_ORANGE }}
              >
                ПРОДОЛЖИТЬ
              </button>
            </div>
          )}

          {step === 'phone' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">
              {!isManual ? (
                <div className="space-y-6 py-4">
                  <button
                    onClick={handleRequestContact}
                    className="w-full text-black py-6 rounded-3xl font-black uppercase text-[11px] tracking-widest shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3"
                    style={{ backgroundColor: BRAND_ORANGE }}
                  >
                    <Share2 className="w-5 h-5" />
                    ОТПРАВИТЬ НОМЕР
                  </button>
                  <button onClick={() => { setIsManual(true); tg?.HapticFeedback.impactOccurred('light'); }}
                    className="text-[10px] font-black text-gray-300 uppercase tracking-widest hover:text-black transition-colors">
                    Ввести вручную
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-2 text-left">
                    <label className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-4">Номер телефона</label>
                    <div className="relative group">
                      <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-[#FF7800] transition-colors" />
                      <input
                        type="tel"
                        value={data.phone || '+'}
                        onChange={handlePhoneChange}
                        placeholder="+код..."
                        className={`w-full bg-gray-50 rounded-2xl py-5 pl-14 pr-4 text-sm font-bold border-2 outline-none transition-all ${error ? 'border-red-500 bg-red-50' : 'border-transparent focus:border-[#FF7800]'}`}
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => { setIsManual(false); tg?.HapticFeedback.impactOccurred('light'); }}
                      className="w-1/4 bg-gray-100 text-gray-400 py-5 rounded-2xl font-black uppercase text-[9px] active:scale-95 transition-all">
                      Назад
                    </button>
                    <button onClick={() => proceedToVerification(data.phone)}
                      className="flex-grow bg-black py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                      style={{ color: BRAND_ORANGE }}
                    >
                      ДАЛЕЕ <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                  {error && <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider">{error}</p>}
                </div>
              )}
            </div>
          )}

          {step === 'verifying' && (
            <div className="py-12 flex flex-col items-center justify-center space-y-8 animate-in zoom-in-95 duration-700">
              <div className="relative">
                <div className={`w-24 h-24 border-4 border-orange-100 rounded-full animate-spin`} style={{ borderTopColor: BRAND_ORANGE }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck className="w-10 h-10 opacity-20" style={{ color: BRAND_ORANGE }} />
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-black uppercase tracking-widest text-black">Подготовка меню...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
