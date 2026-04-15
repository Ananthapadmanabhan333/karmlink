'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Star, Filter, Shirt } from 'lucide-react';
import { Card, Avatar, Badge, ScoreBadge, EmptyState } from '@/components/ui/Elements';
import { BottomNav } from '@/components/ui/BottomNav';
import { workerAPI } from '@/lib/api';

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

export default function SearchPage() {
  const router = useRouter();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    serviceType: '',
    minRating: 0,
    sortBy: 'workScore',
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchWorkers();
  }, [filters]);

  const fetchWorkers = async () => {
    setIsLoading(true);
    try {
      const params: Record<string, any> = { limit: 50, sortBy: filters.sortBy };
      if (filters.minRating > 0) params.minRating = filters.minRating;
      if (filters.serviceType) params.serviceType = filters.serviceType;
      
      const response = await workerAPI.getWorkers(params);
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
      <header className="bg-primary-800 text-white px-4 py-4">
        <h1 className="text-xl font-bold mb-4">Find Workers</h1>
        
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors"
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 p-4 bg-white/10 rounded-xl space-y-3 animate-fade-in">
            <div>
              <label className="text-sm text-primary-200 mb-1 block">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                className="w-full bg-white text-gray-900 rounded-lg p-2"
              >
                <option value="workScore">Work Score</option>
                <option value="rating">Rating</option>
                <option value="earnings">Most Earning</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-primary-200 mb-1 block">Service Type</label>
              <select
                value={filters.serviceType}
                onChange={(e) => setFilters({ ...filters, serviceType: e.target.value })}
                className="w-full bg-white text-gray-900 rounded-lg p-2"
              >
                <option value="">All</option>
                <option value="ironing">Ironing Only</option>
                <option value="laundry">Laundry</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-primary-200 mb-1 block">Minimum Rating</label>
              <select
                value={filters.minRating}
                onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
                className="w-full bg-white text-gray-900 rounded-lg p-2"
              >
                <option value="0">Any</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>
          </div>
        )}
      </header>

      <main className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-500">{filteredWorkers.length} workers found</p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="flex gap-3">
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
            icon={Search}
            title="No workers found"
            description="Try adjusting your filters or search terms."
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
                  <Avatar name={worker.name} src={worker.avatar} size="lg" />
                  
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
                      <Badge variant="neutral" className="capitalize">
                        <Shirt className="w-3 h-3 mr-1" />
                        {worker.serviceType}
                      </Badge>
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
