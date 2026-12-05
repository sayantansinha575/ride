import React, { useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useTatito } from '../../store/TatitoContext';

interface PhoneAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export const PhoneAuthModal: React.FC<PhoneAuthModalProps> = ({
  isOpen,
  onClose,
  onVerified,
}) => {
  const { loginWithPhone } = useTatito();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isPhoneValid = phoneDigits.length === 10;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhoneDigits(digitsOnly);
    if (error) setError('');
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setOtpInput('');
    setStep('otp');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otpInput.replace(/\D/g, '');
    if (cleanOtp.length !== 4) {
      setError('Please enter the 4-digit SMS verification code.');
      return;
    }
    if (cleanOtp !== '1234') {
      setError('Incorrect code. Use demo verification code 1234.');
      return;
    }
    const res = loginWithPhone(phoneDigits);
    if (!res.ok) {
      setError(res.error || 'Unable to verify phone number.');
      return;
    }
    setError('');
    setStep('phone');
    onVerified();
  };

  const formattedPhone =
    phoneDigits.length === 10
      ? `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`
      : `+91 ${phoneDigits}`;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 tatito-bento-card backdrop-blur-xl border-t border-[#4EB3F8]/40 shadow-[0_-20px_50px_-12px_rgba(4,28,54,0.95)]"
      role="dialog"
      aria-modal="false"
      aria-labelledby="phone-auth-heading"
    >
      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 py-5 sm:py-6 text-[#FDFDFD]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mobile sign in"
          className="absolute top-4 right-4 sm:top-5 sm:right-8 w-9 h-9 rounded-full bg-[#05294F]/80 hover:bg-[#036AB2] border border-[#4EB3F8]/30 text-[#D0D1D3] hover:text-[#FDFDFD] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Circular Hand-with-Phone +91 Icon */}
        <div className="w-13 h-13 rounded-full bg-[#4EB3F8]/18 border border-[#4EB3F8]/35 flex items-center justify-center mb-3.5">
          <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10" aria-hidden="true">
            <path
              d="M19 31.5c0 4 2.6 8.5 7 9.5 4.4 1 8.5-1.5 9.5-6.5l1.2-7.5-4.5-1.5-2.5 5H21l-2 1Z"
              fill="#D98A5C"
            />
            <rect x="16" y="7" width="17" height="29" rx="3" fill="#0B0B0B" />
            <rect x="17.5" y="9" width="14" height="24" rx="1.8" fill="#FDFDFD" />
            <rect x="17.5" y="9" width="14" height="8" rx="1.4" fill="#036AB2" />
            <text
              x="24.5"
              y="15"
              textAnchor="middle"
              fill="#FDFDFD"
              fontSize="5.8"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              +91
            </text>
            <circle cx="21" cy="21" r="1.1" fill="#D0D1D3" />
            <circle cx="24.5" cy="21" r="1.1" fill="#D0D1D3" />
            <circle cx="28" cy="21" r="1.1" fill="#D0D1D3" />
            <circle cx="21" cy="24.5" r="1.1" fill="#D0D1D3" />
            <circle cx="24.5" cy="24.5" r="1.1" fill="#D0D1D3" />
            <circle cx="28" cy="24.5" r="1.1" fill="#D0D1D3" />
            <rect x="20" y="27.5" width="9" height="2.6" rx="1.2" fill="#22C55E" />
            <path
              d="M14 23.5c0-1.4 1.2-2.4 2.7-2.2l4.8.8c1.2.2 2 1.2 1.8 2.4-.2 1.2-1.2 2-2.4 1.8l-5.2-.9c-1-.2-1.7-1-1.7-1.9Z"
              fill="#E5986B"
            />
          </svg>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-3.5">
            <div>
              <h2
                id="phone-auth-heading"
                className="text-[22px] sm:text-[26px] font-bold font-display tracking-tight text-[#FDFDFD]"
              >
                Enter your mobile number
              </h2>
              <p className="text-[14.5px] sm:text-[15px] text-[#D0D1D3] mt-0.5">
                You’ll get an SMS to confirm your number
              </p>
            </div>

            {/* Full-Width Country Code + Phone Input */}
            <div className="flex items-center gap-3 h-13 sm:h-14 px-4 rounded-xl border border-[#4EB3F8]/40 focus-within:border-[#FDF0B1] bg-[#0B0B0B]/35 transition-colors">
              <div className="flex items-center gap-2.5 pr-3 border-r border-[#4EB3F8]/25 shrink-0">
                <svg
                  viewBox="0 0 24 16"
                  className="w-7 h-5 rounded-[3px] shrink-0 shadow-xs"
                  aria-hidden="true"
                >
                  <rect width="24" height="5.33" fill="#FF9933" />
                  <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
                  <rect y="10.67" width="24" height="5.33" fill="#138808" />
                  <circle cx="12" cy="8" r="1.8" stroke="#000080" strokeWidth="0.6" fill="none" />
                  <circle cx="12" cy="8" r="0.45" fill="#000080" />
                </svg>
                <span className="text-[17px] font-medium text-[#FDFDFD] font-mono">+91</span>
              </div>

              <input
                type="tel"
                inputMode="numeric"
                autoFocus
                maxLength={10}
                value={phoneDigits}
                onChange={handlePhoneChange}
                placeholder="Enter 10-digit mobile number"
                aria-label="Mobile number"
                className="w-full border-0 bg-transparent p-0 text-[17px] sm:text-[18px] font-medium font-mono tabular-nums text-[#FDFDFD] placeholder:text-[#D0D1D3]/45 focus:outline-none"
              />
            </div>

            {error && <p className="text-sm font-medium text-[#FDF0B1]">{error}</p>}

            <button
              type="submit"
              className={`w-full h-12 sm:h-[52px] rounded-xl text-[17px] font-bold transition-colors cursor-pointer ${
                isPhoneValid
                  ? 'bg-[#FDF0B1] hover:bg-[#fde68a] text-[#0B0B0B] shadow-md'
                  : 'bg-[#D0D1D3]/25 hover:bg-[#D0D1D3]/35 text-[#D0D1D3]/85'
              }`}
            >
              Next
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-3.5">
            <div>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4EB3F8] hover:text-[#FDFDFD] mb-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Change number ({formattedPhone})
              </button>
              <h2
                id="phone-auth-heading"
                className="text-[22px] sm:text-[26px] font-bold font-display tracking-tight text-[#FDFDFD]"
              >
                Enter SMS verification code
              </h2>
              <p className="text-[14.5px] sm:text-[15px] text-[#D0D1D3] mt-0.5">
                Sent to <span className="font-mono text-[#FDFDFD]">{formattedPhone}</span> · Demo code:{' '}
                <span className="font-mono font-semibold text-[#FDF0B1]">1234</span>
              </p>
            </div>

            <div className="flex items-center h-13 sm:h-14 px-4 rounded-xl border border-[#4EB3F8]/40 focus-within:border-[#FDF0B1] bg-[#0B0B0B]/35 transition-colors">
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                maxLength={4}
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (error) setError('');
                }}
                placeholder="Enter 4-digit OTP (1234)"
                aria-label="4-digit SMS verification code"
                className="w-full border-0 bg-transparent p-0 text-[18px] font-bold font-mono tracking-[0.28em] text-[#FDFDFD] placeholder:tracking-normal placeholder:font-medium placeholder:text-[#D0D1D3]/45 focus:outline-none"
              />
            </div>

            {error && <p className="text-sm font-medium text-[#FDF0B1]">{error}</p>}

            <button
              type="submit"
              className="w-full h-12 sm:h-[52px] rounded-xl bg-[#FDF0B1] hover:bg-[#fde68a] text-[#0B0B0B] text-[17px] font-bold shadow-md transition-colors cursor-pointer"
            >
              Verify &amp; Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
