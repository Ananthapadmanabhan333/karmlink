'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Shirt, DollarSign, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Elements';
import { workerAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/auth';

const steps = [
  { id: 1, title: 'Your Name', icon: MapPin },
  { id: 2, title: 'Service', icon: Shirt },
  { id: 3, title: 'Pricing', icon: DollarSign },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setAuth, token } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    locality: '',
    serviceType: 'ironing',
    perShirt: 8,
    perPant: 10,
    minimum: 50,
  });

  const updateForm = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      const response = await workerAPI.updateProfile({
        name: formData.name,
        role: 'worker',
        serviceType: formData.serviceType,
        location: {
          address: `${formData.locality}, ${formData.city}`,
          city: formData.city,
          locality: formData.locality,
        },
        pricing: {
          perShirt: formData.perShirt,
          perPant: formData.perPant,
          minimum: formData.minimum,
        },
      });

      if (response.data.success) {
        const updatedUser = response.data.data.user;
        const workerProfile = response.data.data.workerProfile;
        
        if (token && updatedUser) {
          setAuth(token, updatedUser, workerProfile);
        }
        
        addToast('success', 'Welcome to KarmLink! Your worker profile is ready.');
        router.push('/worker/dashboard');
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Failed to complete setup');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-800 to-primary-900 flex flex-col">
      <div className="flex-1 flex flex-col px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          {currentStep > 1 && (
            <button
              onClick={handleBack}
              className="p-2 text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
          )}
          <div className="flex-1 flex justify-center gap-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`w-3 h-3 rounded-full transition-colors ${
                  step.id <= currentStep ? 'bg-white' : 'bg-white/30'
                }`}
              />
            ))}
          </div>
          <div className="w-10" />
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white mb-2">
            {steps[currentStep - 1].title}
          </h1>
          <p className="text-primary-200">
            Step {currentStep} of {steps.length}
          </p>
        </div>

        <div className="flex-1">
          {currentStep === 1 && (
            <div className="bg-white rounded-2xl p-6 shadow-elevated animate-fade-in">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                What should we call you?
              </h2>
              <div className="space-y-4">
                <Input
                  label="Your Name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                />
                <Input
                  label="City"
                  placeholder="e.g., Mumbai, Delhi, Bangalore"
                  value={formData.city}
                  onChange={(e) => updateForm('city', e.target.value)}
                />
                <Input
                  label="Locality / Area"
                  placeholder="e.g., Andheri West, Koramangala"
                  value={formData.locality}
                  onChange={(e) => updateForm('locality', e.target.value)}
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="bg-white rounded-2xl p-6 shadow-elevated animate-fade-in">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                What services do you offer?
              </h2>
              <div className="space-y-3">
                {[
                  { id: 'ironing', label: 'Ironing Only', desc: 'Focus on ironing services' },
                  { id: 'laundry', label: 'Laundry + Ironing', desc: 'Wash, dry clean and iron' },
                  { id: 'dry-cleaning', label: 'Dry Cleaning', desc: 'Professional dry cleaning' },
                ].map((option) => (
                  <Card
                    key={option.id}
                    variant="elevated"
                    onClick={() => updateForm('serviceType', option.id)}
                    className={`cursor-pointer transition-all ${
                      formData.serviceType === option.id
                        ? 'ring-2 ring-primary-500 bg-primary-50'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{option.label}</h3>
                        <p className="text-sm text-gray-500">{option.desc}</p>
                      </div>
                      {formData.serviceType === option.id && (
                        <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="bg-white rounded-2xl p-6 shadow-elevated animate-fade-in">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Set your prices (per item)
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shirt / Top
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">₹</span>
                    <Input
                      type="number"
                      value={formData.perShirt}
                      onChange={(e) => updateForm('perShirt', parseInt(e.target.value) || 0)}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pant / Trouser
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">₹</span>
                    <Input
                      type="number"
                      value={formData.perPant}
                      onChange={(e) => updateForm('perPant', parseInt(e.target.value) || 0)}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Order
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">₹</span>
                    <Input
                      type="number"
                      value={formData.minimum}
                      onChange={(e) => updateForm('minimum', parseInt(e.target.value) || 0)}
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum charge for any order
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        <Button
          onClick={currentStep === 3 ? handleComplete : handleNext}
          isLoading={isLoading}
          className="w-full"
          size="lg"
          rightIcon={currentStep < 3 ? <ArrowRight className="w-5 h-5" /> : undefined}
        >
          {currentStep === 3 ? 'Complete Setup' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}
