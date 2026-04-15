'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Calendar, DollarSign, Briefcase, Star } from 'lucide-react';
import { Card, Badge } from '@/components/ui/Elements';
import { BottomNav } from '@/components/ui/BottomNav';
import { workerAPI } from '@/lib/api';

export default function EarningsPage() {
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('week');
  const [earnings, setEarnings] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchEarnings();
  }, [period]);

  const fetchEarnings = async () => {
    setIsLoading(true);
    try {
      const response = await workerAPI.getEarnings(period);
      if (response.data.success) {
        setEarnings(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch earnings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const periodLabels = {
    today: 'Today',
    week: 'This Week',
    month: 'This Month',
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <h1 className="text-xl font-bold">Earnings</h1>
      </header>

      <div className="px-4 py-3">
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          {(['today', 'week', 'month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${
                period === p
                  ? 'bg-white text-primary-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      <main className="px-4 py-2">
        <Card variant="elevated" className="mb-4 bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-green-100 text-sm">{periodLabels[period]} Earnings</p>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <p className="text-4xl font-bold mb-1">
            ₹{earnings?.totalEarnings?.toLocaleString() || 0}
          </p>
          <p className="text-green-100 text-sm">
            {earnings?.jobCount || 0} jobs completed
          </p>
        </Card>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card variant="elevated">
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">Jobs Done</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{earnings?.jobCount || 0}</p>
          </Card>

          <Card variant="elevated">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">Per Job</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              ₹{Math.round(earnings?.averagePerJob || 0)}
            </p>
          </Card>
        </div>

        <Card variant="elevated" className="mb-4">
          <h3 className="font-semibold text-gray-900 mb-3">Work Score</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-primary-800">{earnings?.currentScore || 0}</p>
              <p className="text-sm text-gray-500">Current Score</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Jobs Completed</p>
              <p className="font-semibold">{earnings?.jobsCompleted || 0}</p>
            </div>
          </div>
        </Card>

        {earnings?.dailyEarnings && Object.keys(earnings.dailyEarnings).length > 0 && (
          <Card variant="elevated">
            <h3 className="font-semibold text-gray-900 mb-3">Daily Breakdown</h3>
            <div className="space-y-2">
              {Object.entries(earnings.dailyEarnings as Record<string, number>)
                .sort((a, b) => b[0].localeCompare(a[0]))
                .slice(0, 7)
                .map(([date, amount]) => (
                  <div key={date} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                    <span className="font-semibold text-green-600">₹{amount}</span>
                  </div>
                ))}
            </div>
          </Card>
        )}

        <Card variant="elevated" className="mt-4">
          <h3 className="font-semibold text-gray-900 mb-3">How Work Score is Calculated</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center justify-between">
              <span>Jobs Completed</span>
              <span className="font-medium">× 2 points each</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                Rating Average
              </span>
              <span className="font-medium">× 5 points</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Consistency Bonus</span>
              <span className="font-medium">+10 to +20 points</span>
            </div>
          </div>
          <div className="mt-3 p-3 bg-primary-50 rounded-xl">
            <p className="text-sm text-primary-700">
              Work Score helps you build credibility and access financial services!
            </p>
          </div>
        </Card>
      </main>

      <BottomNav role="worker" />
    </div>
  );
}
