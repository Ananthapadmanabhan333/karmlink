'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, ArrowLeft, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/auth';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [devOTP, setDevOTP] = useState<string | null>(null);

  const handleSendOTP = async () => {
    if (phone.length !== 10) {
      addToast('error', 'Please enter a valid 10-digit phone number');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.requestOTP(phone);
      if (response.data.success) {
        setStep('otp');
        if (response.data.devMode) {
          setDevOTP(response.data.otp);
        }
        addToast('success', 'OTP sent successfully!');
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      addToast('error', 'Please enter the 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.verifyOTP(phone, otp);
      if (response.data.success) {
        const { token, user, isNewUser, hasWorkerProfile } = response.data.data;
        setAuth(token, user, hasWorkerProfile ? undefined : null);
        
        if (isNewUser) {
          router.push('/onboarding');
        } else if (user.role === 'worker' && hasWorkerProfile) {
          router.push('/worker/dashboard');
        } else {
          router.push('/home');
        }
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-800 to-primary-900 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="mb-8 text-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-elevated">
            <span className="text-3xl font-bold text-primary-800">KL</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">KarmLink</h1>
          <p className="text-primary-200 text-lg">Empowering Workers, Connecting Lives</p>
        </div>

        <div className="w-full max-w-sm">
          {step === 'phone' ? (
            <div className="bg-white rounded-2xl p-6 shadow-elevated animate-fade-in">
              <h2 className="text-xl font-semibold text-gray-900 mb-1">Welcome!</h2>
              <p className="text-gray-500 mb-6">Enter your phone number to continue</p>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="flex">
                  <div className="flex items-center justify-center w-16 h-14 bg-gray-100 rounded-xl rounded-r-none border-2 border-r-0 border-gray-200 text-gray-600 font-medium">
                    +91
                  </div>
                  <Input
                    type="tel"
                    placeholder="Enter 10-digit number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="rounded-l-none"
                    inputMode="numeric"
                  />
                </div>
              </div>

              <Button
                onClick={handleSendOTP}
                isLoading={isLoading}
                className="w-full"
                size="lg"
              >
                <Phone className="w-5 h-5 mr-2" />
                Get OTP
              </Button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 shadow-elevated animate-fade-in">
              <button
                onClick={() => setStep('phone')}
                className="flex items-center text-gray-500 mb-4 hover:text-gray-700"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </button>

              <h2 className="text-xl font-semibold text-gray-900 mb-1">Enter OTP</h2>
              <p className="text-gray-500 mb-6">
                We sent a code to <span className="font-medium">+91 {phone}</span>
              </p>

              {devOTP && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <p className="text-sm text-amber-800 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Dev Mode: Your OTP is <span className="font-bold">{devOTP}</span>
                  </p>
                </div>
              )}

              <div className="mb-6">
                <Input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-center text-2xl tracking-widest font-mono"
                  inputMode="numeric"
                />
              </div>

              <Button
                onClick={handleVerifyOTP}
                isLoading={isLoading}
                className="w-full"
                size="lg"
              >
                Verify & Continue
              </Button>

              <button
                onClick={handleSendOTP}
                className="w-full mt-4 text-primary-600 font-medium hover:text-primary-700"
              >
                Resend OTP
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 text-center">
        <p className="text-primary-200 text-sm">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}
