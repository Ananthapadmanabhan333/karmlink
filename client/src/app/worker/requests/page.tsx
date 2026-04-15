'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, CheckCircle, XCircle, MapPin, Phone, Calendar, Shirt } from 'lucide-react';
import { Card, Avatar, Badge, EmptyState } from '@/components/ui/Elements';
import { Button } from '@/components/ui/Button';
import { BottomNav } from '@/components/ui/BottomNav';
import { jobAPI } from '@/lib/api';
import { useToastStore } from '@/stores/auth';
import { format } from 'date-fns';

interface JobRequest {
  id: string;
  customer: { id: string; name: string; phone: string; avatar: string | null };
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  items: { type: string; quantity: number }[];
  subtotal: number;
  totalAmount: number;
  createdAt: string;
}

export default function JobRequestsPage() {
  const router = useRouter();
  const { addToast } = useToastStore();
  
  const [activeTab, setActiveTab] = useState<'pending' | 'active'>('pending');
  const [jobs, setJobs] = useState<JobRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const response = await jobAPI.getJobRequests({ status: activeTab });
      if (response.data.success) {
        setJobs(response.data.data.jobs);
      }
    } catch (error) {
      addToast('error', 'Failed to load job requests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (jobId: string, action: 'accepted' | 'cancelled') => {
    setActionLoading(jobId);
    try {
      const response = await jobAPI.updateJobStatus(jobId, action);
      if (response.data.success) {
        addToast('success', action === 'accepted' ? 'Job accepted!' : 'Job declined');
        fetchRequests();
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (jobId: string) => {
    setActionLoading(jobId);
    try {
      const response = await jobAPI.updateJobStatus(jobId, 'completed');
      if (response.data.success) {
        addToast('success', 'Job marked as complete!');
        fetchRequests();
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <h1 className="text-xl font-bold">Job Requests</h1>
      </header>

      <div className="px-4 py-3">
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          {(['pending', 'active'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-white text-primary-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'pending' ? 'New Requests' : 'Active Jobs'}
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
            title={activeTab === 'pending' ? 'No new requests' : 'No active jobs'}
            description={activeTab === 'pending' 
              ? 'New booking requests will appear here'
              : 'Your accepted jobs will appear here'}
          />
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <Card key={job.id} variant="elevated">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={job.customer.name} src={job.customer.avatar} size="md" />
                    <div>
                      <h3 className="font-semibold text-gray-900">{job.customer.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {job.customer.phone}
                      </p>
                    </div>
                  </div>
                  <Badge variant={job.status === 'pending' ? 'warning' : 'primary'}>
                    {job.status === 'pending' ? 'New' : 'Active'}
                  </Badge>
                </div>

                <div className="bg-gray-50 rounded-xl p-3 mb-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(job.scheduledDate), 'dd MMM yyyy')} at {job.scheduledTime}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mt-0.5" />
                    <span>{job.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Shirt className="w-4 h-4" />
                    <span>
                      {job.items.map(item => `${item.quantity} ${item.type}${item.quantity > 1 ? 's' : ''}`).join(', ')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-gray-400">Earnings</p>
                    <p className="text-xl font-bold text-green-600">₹{job.totalAmount}</p>
                  </div>
                </div>

                {activeTab === 'pending' ? (
                  <div className="flex gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => handleAction(job.id, 'cancelled')}
                      isLoading={actionLoading === job.id}
                      className="flex-1"
                      leftIcon={<XCircle className="w-4 h-4" />}
                    >
                      Decline
                    </Button>
                    <Button
                      variant="success"
                      onClick={() => handleAction(job.id, 'accepted')}
                      isLoading={actionLoading === job.id}
                      className="flex-1"
                      leftIcon={<CheckCircle className="w-4 h-4" />}
                    >
                      Accept
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="success"
                    onClick={() => handleComplete(job.id)}
                    isLoading={actionLoading === job.id}
                    className="w-full"
                    leftIcon={<CheckCircle className="w-4 h-4" />}
                  >
                    Mark as Complete
                  </Button>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>

      <BottomNav role="worker" />
    </div>
  );
}
