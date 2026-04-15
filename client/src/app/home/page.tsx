'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Search, Star, Clock, ChevronRight, Shirt } from 'lucide-react';
import { Card, Avatar, Badge, ScoreBadge, EmptyState } from '@/components/ui/Elements';
import { BottomNav } from '@/components/ui/BottomNav';
import { workerAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';

interface Worker {
  id: string;
  userId: string;
  name: string;
  phone: string;
  avatar: string | null;
  serviceType: string;
  location: { city: string; locality: string };
  pricing: { perShirt: number; perPant: number; minimum: number };
  workScore: number;
  jobsCompleted: number;
  rating: { average: number; count: number };
  isVerified: boolean;
}

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      const response = await workerAPI.getWorkers({ limit: 20 });
      if (response.data.success) {
        setWorkers(response.data.data.workers);
      }
    } catch (error) {
      console.error('Failed to fetch workers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredWorkers = workers.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.location.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.location.locality.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-primary-200 text-sm">Welcome back,</p>
            <h1 className="text-xl font-bold">{user?.name || 'Customer'}</h1>
          </div>
          <Avatar name={user?.name} src={user?.avatar} size="md" />
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search workers near you..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </div>
      </header>

      <main className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Nearby Workers</h2>
          <Badge variant="primary">{filteredWorkers.length} available</Badge>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="flex gap-4">
                  <div className="w-14 h-14 bg-gray-200 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-32 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-24" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredWorkers.length === 0 ? (
          <EmptyState
            icon={Shirt}
            title="No workers found"
            description="No ironing workers are available in your area yet."
          />
        ) : (
          <div className="space-y-3">
            {filteredWorkers.map((worker) => (
              <Card
                key={worker.id}
                variant="elevated"
                onClick={() => router.push(`/worker/${worker.id}`)}
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <div className="flex gap-4">
                  <div className="relative">
                    <Avatar name={worker.name} src={worker.avatar} size="lg" />
                    {worker.isVerified && (
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                        <Badge variant="success" className="text-[8px] p-0 w-3 h-3">✓</Badge>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {worker.name}
                      </h3>
                      <ScoreBadge score={worker.workScore} size="sm" />
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {worker.location.locality || worker.location.city}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {worker.rating.average.toFixed(1)} ({worker.rating.count})
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">
                          ₹{worker.pricing.perShirt}/shirt
                        </span>
                        <span className="text-gray-300">•</span>
                        <span className="text-gray-600">
                          ₹{worker.pricing.perPant}/pant
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <BottomNav role="customer" />
    </div>
  );
}
