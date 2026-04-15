'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Star, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { Card, Avatar, Badge, EmptyState } from '@/components/ui/Elements';
import { Button } from '@/components/ui/Button';
import { BottomNav } from '@/components/ui/BottomNav';
import { jobAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/auth';
import { format } from 'date-fns';

interface Job {
  id: string;
  customer: { id: string; name: string; phone: string; avatar: string | null };
  worker: { id: string; name: string; phone: string; avatar: string | null };
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  items: { type: string; quantity: number }[];
  subtotal: number;
  totalAmount: number;
  rating: { stars: number; feedback: string } | null;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'primary' | 'neutral'; icon: any }> = {
  pending: { label: 'Pending', variant: 'warning', icon: Clock },
  accepted: { label: 'Accepted', variant: 'primary', icon: CheckCircle },
  'in-progress': { label: 'In Progress', variant: 'primary', icon: Clock },
  completed: { label: 'Completed', variant: 'success', icon: CheckCircle },
  cancelled: { label: 'Cancelled', variant: 'error', icon: XCircle },
};

export default function BookingsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ratingJob, setRatingJob] = useState<Job | null>(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [isRating, setIsRating] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [activeTab]);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const statusFilter = activeTab === 'active' ? 'active' : 'completed';
      const response = await jobAPI.getJobs('customer', { status: statusFilter });
      if (response.data.success) {
        setJobs(response.data.data.jobs);
      }
    } catch (error) {
      addToast('error', 'Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRateJob = async () => {
    if (!ratingJob) return;
    
    setIsRating(true);
    try {
      const response = await jobAPI.rateJob(ratingJob.id, rating, feedback);
      if (response.data.success) {
        addToast('success', 'Thank you for your rating!');
        setRatingJob(null);
        setRating(5);
        setFeedback('');
        fetchJobs();
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setIsRating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <h1 className="text-xl font-bold">My Bookings</h1>
      </header>

      <div className="px-4 py-3">
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          {(['active', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-white text-primary-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'active' ? 'Active' : 'History'}
            </button>
          ))}
        </div>
      </div>

      <main className="px-4 py-2">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="flex gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-16" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Clock}
            title={activeTab === 'active' ? 'No active bookings' : 'No completed bookings'}
            description={activeTab === 'active' 
              ? 'Book a worker to get started!'
              : 'Your completed bookings will appear here.'}
          />
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => {
              const status = statusConfig[job.status];
              const StatusIcon = status.icon;
              
              return (
                <Card key={job.id} variant="elevated">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={job.worker.name} src={job.worker.avatar} size="md" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{job.worker.name}</h3>
                        <p className="text-sm text-gray-500">
                          {format(new Date(job.scheduledDate), 'dd MMM')} at {job.scheduledTime}
                        </p>
                      </div>
                    </div>
                    <Badge variant={status.variant}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {status.label}
                    </Badge>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-3 mb-3">
                    <p className="text-sm text-gray-600 mb-1">{job.address}</p>
                    <div className="flex gap-3 text-sm">
                      <span>Shirts: {job.items.find(i => i.type === 'shirt')?.quantity || 0}</span>
                      <span>Pants: {job.items.find(i => i.type === 'pant')?.quantity || 0}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Total Amount</p>
                      <p className="text-lg font-bold text-gray-900">₹{job.totalAmount}</p>
                    </div>
                    
                    {job.status === 'completed' && !job.rating && (
                      <button
                        onClick={() => setRatingJob(job)}
                        className="btn btn-primary btn-sm"
                      >
                        <Star className="w-4 h-4 mr-1" />
                        Rate
                      </button>
                    )}
                    
                    {job.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        <span className="font-medium">{job.rating.stars}</span>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {ratingJob && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <Card variant="elevated" className="w-full max-w-md animate-slide-up">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Rate your experience
            </h3>
            
            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-10 h-10 ${
                      star <= rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            
            <textarea
              placeholder="Add feedback (optional)"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="input min-h-[100px] resize-none mb-4"
            />
            
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setRatingJob(null)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={handleRateJob}
                isLoading={isRating}
                className="flex-1"
              >
                Submit
              </Button>
            </div>
          </Card>
        </div>
      )}

      <BottomNav role="customer" />
    </div>
  );
}
