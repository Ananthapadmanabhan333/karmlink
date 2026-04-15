'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Briefcase, DollarSign, TrendingUp, Search, CheckCircle, XCircle } from 'lucide-react';
import { Card, Avatar, Badge, ScoreBadge, Skeleton } from '@/components/ui/Elements';
import { Input } from '@/components/ui/Input';
import { adminAPI } from '@/lib/api';
import { useToastStore } from '@/stores/auth';

export default function AdminDashboard() {
  const router = useRouter();
  const { addToast } = useToastStore();
  
  const [stats, setStats] = useState<any>(null);
  const [workers, setWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'verified' | 'unverified'>('all');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [dashboardRes, workersRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getWorkers({ limit: 10, sortBy: 'workScore' }),
      ]);

      if (dashboardRes.data.success) {
        setStats(dashboardRes.data.data);
      }
      if (workersRes.data.success) {
        setWorkers(workersRes.data.data.workers);
      }
    } catch (error) {
      addToast('error', 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyWorker = async (workerId: string, verified: boolean) => {
    try {
      const response = await adminAPI.updateWorker(workerId, { isVerified: verified });
      if (response.data.success) {
        addToast('success', verified ? 'Worker verified!' : 'Verification revoked');
        fetchDashboard();
      }
    } catch (error) {
      addToast('error', 'Action failed');
    }
  };

  const filteredWorkers = workers.filter(w => {
    const matchesSearch = w.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         w.phone?.includes(searchQuery);
    const matchesFilter = filter === 'all' || 
                         (filter === 'verified' && w.isVerified) ||
                         (filter === 'unverified' && !w.isVerified);
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="bg-primary-800 text-white p-6">
          <h1 className="text-2xl font-bold">KarmLink Admin</h1>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
          </div>
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-primary-800 text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">KarmLink Admin Panel</h1>
          <button
            onClick={() => {
              localStorage.clear();
              router.push('/login');
            }}
            className="text-sm text-primary-200 hover:text-white"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card variant="elevated">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.workers?.total || 0}</p>
                <p className="text-sm text-gray-500">Total Workers</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.workers?.verified || 0}</p>
                <p className="text-sm text-gray-500">Verified</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.jobs?.total || 0}</p>
                <p className="text-sm text-gray-500">Total Jobs</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">₹{stats?.revenue?.total?.toLocaleString() || 0}</p>
                <p className="text-sm text-gray-500">Total Revenue</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card variant="elevated">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Workers Management</h2>
              
              <div className="flex gap-3 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input pl-10"
                  />
                </div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="input w-auto"
                >
                  <option value="all">All</option>
                  <option value="verified">Verified</option>
                  <option value="unverified">Unverified</option>
                </select>
              </div>

              <div className="space-y-3">
                {filteredWorkers.map((worker) => (
                  <div
                    key={worker.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={worker.name} src={worker.avatar} size="md" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900">{worker.name || 'Worker'}</h3>
                          <Badge variant={worker.isVerified ? 'success' : 'warning'}>
                            {worker.isVerified ? 'Verified' : 'Pending'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {worker.phone} • {worker.location?.city || 'N/A'}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          <span>{worker.jobsCompleted} jobs</span>
                          <ScoreBadge score={worker.workScore || 0} size="sm" />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!worker.isVerified ? (
                        <button
                          onClick={() => handleVerifyWorker(worker.id, true)}
                          className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                          title="Verify"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleVerifyWorker(worker.id, false)}
                          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                          title="Revoke"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div>
            <Card variant="elevated">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h2>
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-500">Active Workers</span>
                    <span className="font-bold text-green-600">{stats?.workers?.active || 0}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${(stats?.workers?.active / stats?.workers?.total) * 100 || 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-500">Pending Jobs</span>
                    <span className="font-bold text-amber-600">{stats?.jobs?.pending || 0}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${(stats?.jobs?.pending / stats?.jobs?.total) * 100 || 0}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-500">This Week Jobs</span>
                    <span className="font-bold text-blue-600">{stats?.jobs?.thisWeek || 0}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <TrendingUp className="w-3 h-3" />
                    <span>vs last week</span>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-500">This Week Revenue</span>
                    <span className="font-bold text-green-600">₹{stats?.revenue?.thisWeek?.toLocaleString() || 0}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
