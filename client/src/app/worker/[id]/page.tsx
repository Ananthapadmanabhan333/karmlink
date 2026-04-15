'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { MapPin, Star, Clock, CheckCircle, ArrowLeft, Calendar, Phone, Shirt } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Avatar, Badge, ScoreBadge } from '@/components/ui/Elements';
import { Input } from '@/components/ui/Input';
import { workerAPI, jobAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/auth';

interface Worker {
  id: string;
  userId: string;
  name: string;
  phone: string;
  avatar: string | null;
  serviceType: string;
  location: { city: string; locality: string; address: string };
  pricing: { perShirt: number; perPant: number; minimum: number };
  workScore: number;
  jobsCompleted: number;
  totalEarnings: number;
  rating: { average: number; count: number };
  isVerified: boolean;
  availability: any;
  memberSince: string;
}

export default function WorkerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [worker, setWorker] = useState<Worker | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    date: '',
    time: '',
    address: '',
    shirts: 0,
    pants: 0,
    notes: '',
  });

  useEffect(() => {
    fetchWorker();
  }, [params.id]);

  const fetchWorker = async () => {
    try {
      const response = await workerAPI.getWorker(params.id as string);
      if (response.data.success) {
        setWorker(response.data.data);
      }
    } catch (error) {
      addToast('error', 'Failed to load worker details');
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!bookingForm.date || !bookingForm.time || !bookingForm.address) {
      addToast('error', 'Please fill in all required fields');
      return;
    }

    if (bookingForm.shirts === 0 && bookingForm.pants === 0) {
      addToast('error', 'Please add at least one item');
      return;
    }

    setIsBooking(true);
    try {
      const items = [];
      if (bookingForm.shirts > 0) items.push({ type: 'shirt', quantity: bookingForm.shirts });
      if (bookingForm.pants > 0) items.push({ type: 'pant', quantity: bookingForm.pants });

      const response = await jobAPI.createJob({
        workerId: worker?.userId,
        scheduledDate: bookingForm.date,
        scheduledTime: bookingForm.time,
        address: bookingForm.address,
        items,
        notes: bookingForm.notes,
      });

      if (response.data.success) {
        addToast('success', 'Booking confirmed! The worker will be notified.');
        router.push('/bookings');
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Failed to create booking');
    } finally {
      setIsBooking(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  if (isLoading || !worker) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="bg-primary-800 text-white px-4 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold">Worker Profile</h1>
        </div>
      </header>

      <main className="px-4 py-4">
        <Card variant="elevated" className="mb-4">
          <div className="flex gap-4 mb-4">
            <div className="relative">
              <Avatar name={worker.name} src={worker.avatar} size="xl" />
              {worker.isVerified && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-gray-900">{worker.name}</h2>
                <ScoreBadge score={worker.workScore} size="md" />
              </div>
              
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <MapPin className="w-4 h-4" />
                <span>{worker.location.locality || worker.location.city}</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="font-medium">{worker.rating.average.toFixed(1)}</span>
                  <span className="text-gray-400">({worker.rating.count} reviews)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-primary-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-primary-800">{worker.workScore}</p>
              <p className="text-xs text-primary-600">Work Score</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-green-600">{worker.jobsCompleted}</p>
              <p className="text-xs text-green-600">Jobs Done</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-amber-600">
                ₹{Math.round(worker.totalEarnings)}
              </p>
              <p className="text-xs text-amber-600">Earned</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="font-medium text-gray-900 mb-2">Pricing</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <Shirt className="w-4 h-4 text-gray-400" />
                <span className="font-medium">₹{worker.pricing.perShirt}</span>
                <span className="text-gray-400 text-sm">/shirt</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">₹{worker.pricing.perPant}</span>
                <span className="text-gray-400 text-sm">/pant</span>
              </div>
              <Badge variant="neutral">Min ₹{worker.pricing.minimum}</Badge>
            </div>
          </div>
        </Card>

        {!showBooking ? (
          <Button onClick={() => setShowBooking(true)} className="w-full" size="lg">
            <Calendar className="w-5 h-5 mr-2" />
            Book Now
          </Button>
        ) : (
          <Card variant="elevated" className="animate-fade-in">
            <h3 className="font-semibold text-gray-900 mb-4">Book a Service</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Select Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  className="input"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Select Time
                </label>
                <input
                  type="time"
                  value={bookingForm.time}
                  onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                  className="input"
                />
              </div>
              
              <Input
                label="Pickup Address"
                placeholder="Enter your full address"
                value={bookingForm.address}
                onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Shirts / Tops
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setBookingForm({ ...bookingForm, shirts: Math.max(0, bookingForm.shirts - 1) })}
                      className="w-10 h-10 bg-gray-100 rounded-lg font-bold text-lg"
                    >
                      -
                    </button>
                    <Input
                      type="number"
                      value={bookingForm.shirts}
                      onChange={(e) => setBookingForm({ ...bookingForm, shirts: parseInt(e.target.value) || 0 })}
                      className="text-center"
                    />
                    <button
                      onClick={() => setBookingForm({ ...bookingForm, shirts: bookingForm.shirts + 1 })}
                      className="w-10 h-10 bg-primary-100 text-primary-700 rounded-lg font-bold text-lg"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Pants / Trousers
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setBookingForm({ ...bookingForm, pants: Math.max(0, bookingForm.pants - 1) })}
                      className="w-10 h-10 bg-gray-100 rounded-lg font-bold text-lg"
                    >
                      -
                    </button>
                    <Input
                      type="number"
                      value={bookingForm.pants}
                      onChange={(e) => setBookingForm({ ...bookingForm, pants: parseInt(e.target.value) || 0 })}
                      className="text-center"
                    />
                    <button
                      onClick={() => setBookingForm({ ...bookingForm, pants: bookingForm.pants + 1 })}
                      className="w-10 h-10 bg-primary-100 text-primary-700 rounded-lg font-bold text-lg"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setShowBooking(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="success"
                  onClick={handleBooking}
                  isLoading={isBooking}
                  className="flex-1"
                >
                  Confirm Booking
                </Button>
              </div>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
