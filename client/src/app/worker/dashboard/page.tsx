'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Flame, TrendingUp, Clock, Star, ChevronRight, Shirt } from 'lucide-react';
import { Card, Avatar, Badge, ScoreBadge, EmptyState } from '@/components/ui/Elements';
import { BottomNav } from '@/components/ui/BottomNav';
import { workerAPI } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';

export default function WorkerDashboard() {
  const router = useRouter();
  const { user, workerProfile, setWorkerProfile } = useAuthStore();
  const [earnings, setEarnings] = useState<any>(null);
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [earningsRes, profileRes] = await Promise.all([
        workerAPI.getEarnings('week'),
        workerAPI.getMyProfile(),
      ]);

      if (earningsRes.data.success) {
        setEarnings(earningsRes.data.data);
      }
      
      if (profileRes.data.success) {
        setWorkerProfile(profileRes.data.data.workerProfile);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-primary-200 text-sm">Welcome back,</p>
            <h1 className="text-xl font-bold">{user?.name || 'Worker'}</h1>
          </div>
          <Avatar name={user?.name} src={user?.avatar} size="md" />
        </div>
      </header>

      <main className="px-4 -mt-4">
        <Card variant="elevated" className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Your Work Score</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary-800">
                  {workerProfile?.workScore || 0}
                </span>
                <Badge variant="success" className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Good
                </Badge>
              </div>
            </div>
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Flame className="w-8 h-8 text-white" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-xs text-green-600 font-medium">This Week</span>
              </div>
              <p className="text-xl font-bold text-green-700">
                ₹{earnings?.totalEarnings || 0}
              </p>
              <p className="text-xs text-green-600">
                {earnings?.jobCount || 0} jobs
              </p>
            </div>
            <div className="bg-amber-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                <span className="text-xs text-amber-600 font-medium">Rating</span>
              </div>
              <p className="text-xl font-bold text-amber-700">
                {earnings?.rating?.average?.toFixed(1) || '0.0'}
              </p>
              <p className="text-xs text-amber-600">
                {earnings?.rating?.count || 0} reviews
              </p>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card
            variant="elevated"
            onClick={() => router.push('/worker/requests')}
            className="cursor-pointer hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary-700" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Job Requests</h3>
                <p className="text-sm text-gray-500">View & Accept</p>
              </div>
            </div>
          </Card>

          <Card
            variant="elevated"
            onClick={() => router.push('/worker/earnings')}
            className="cursor-pointer hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-700" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Earnings</h3>
                <p className="text-sm text-gray-500">View Details</p>
              </div>
            </div>
          </Card>
        </div>

        <Card variant="elevated" className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Your Stats</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shirt className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600">Total Jobs</span>
              </div>
              <span className="font-semibold">{workerProfile?.jobsCompleted || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400" />
                <span className="text-gray-600">Average Rating</span>
              </div>
              <span className="font-semibold">
                {workerProfile?.rating?.average?.toFixed(1) || '0.0'} / 5.0
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-gray-600">Total Earnings</span>
              </div>
              <span className="font-semibold text-green-600">
                ₹{workerProfile?.totalEarnings || 0}
              </span>
            </div>
          </div>
        </Card>

        <Card
          variant="elevated"
          onClick={() => router.push('/worker/profile')}
          className="cursor-pointer hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar name={user?.name} src={user?.avatar} size="lg" />
              <div>
                <h3 className="font-semibold text-gray-900">{user?.name || 'Worker'}</h3>
                <p className="text-sm text-gray-500">{user?.phone}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </Card>
      </main>

      <BottomNav role="worker" />
    </div>
  );
}
