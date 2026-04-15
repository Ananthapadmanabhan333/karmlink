'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Phone, Mail, Shirt, Star, LogOut, Edit2, Check, X } from 'lucide-react';
import { Card, Avatar, Badge, ScoreBadge } from '@/components/ui/Elements';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BottomNav } from '@/components/ui/BottomNav';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/auth';
import { workerAPI } from '@/lib/api';

export default function WorkerProfilePage() {
  const router = useRouter();
  const { user, workerProfile, setWorkerProfile, logout } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    city: workerProfile?.location?.city || '',
    locality: workerProfile?.location?.locality || '',
    perShirt: workerProfile?.pricing?.perShirt || 8,
    perPant: workerProfile?.pricing?.perPant || 10,
    minimum: workerProfile?.pricing?.minimum || 50,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await workerAPI.getMyProfile();
      if (response.data.success) {
        setWorkerProfile(response.data.data.workerProfile);
        setFormData({
          name: response.data.data.user.name || '',
          city: response.data.data.workerProfile?.location?.city || '',
          locality: response.data.data.workerProfile?.location?.locality || '',
          perShirt: response.data.data.workerProfile?.pricing?.perShirt || 8,
          perPant: response.data.data.workerProfile?.pricing?.perPant || 10,
          minimum: response.data.data.workerProfile?.pricing?.minimum || 50,
        });
      }
    } catch (error) {
      addToast('error', 'Failed to load profile');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await workerAPI.updateProfile({
        name: formData.name,
        location: {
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
        addToast('success', 'Profile updated successfully!');
        setIsEditing(false);
        fetchProfile();
      }
    } catch (error: any) {
      addToast('error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">My Profile</h1>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 hover:bg-white/10 rounded-xl transition-colors"
            >
              <Edit2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      <main className="px-4 py-4">
        <Card variant="elevated" className="mb-4">
          <div className="flex items-center gap-4 mb-4">
            <Avatar name={user?.name} src={user?.avatar} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{user?.name || 'Worker'}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={workerProfile?.isVerified ? 'success' : 'warning'}>
                  {workerProfile?.isVerified ? 'Verified' : 'Pending Verification'}
                </Badge>
                <ScoreBadge score={workerProfile?.workScore || 0} size="sm" />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-gray-600">
              <Phone className="w-5 h-5" />
              <span>+91 {user?.phone}</span>
            </div>
            {workerProfile?.location?.city && (
              <div className="flex items-center gap-3 text-gray-600">
                <MapPin className="w-5 h-5" />
                <span>{workerProfile.location.locality}, {workerProfile.location.city}</span>
              </div>
            )}
          </div>
        </Card>

        {isEditing ? (
          <Card variant="elevated" className="mb-4 animate-fade-in">
            <h3 className="font-semibold text-gray-900 mb-4">Edit Profile</h3>
            
            <div className="space-y-4">
              <Input
                label="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="City"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
                <Input
                  label="Locality"
                  value={formData.locality}
                  onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                />
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Pricing</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Per Shirt</label>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">₹</span>
                      <Input
                        type="number"
                        value={formData.perShirt}
                        onChange={(e) => setFormData({ ...formData, perShirt: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Per Pant</label>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">₹</span>
                      <Input
                        type="number"
                        value={formData.perPant}
                        onChange={(e) => setFormData({ ...formData, perPant: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Minimum</label>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">₹</span>
                      <Input
                        type="number"
                        value={formData.minimum}
                        onChange={(e) => setFormData({ ...formData, minimum: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="secondary"
                  onClick={() => setIsEditing(false)}
                  className="flex-1"
                  leftIcon={<X className="w-4 h-4" />}
                >
                  Cancel
                </Button>
                <Button
                  variant="success"
                  onClick={handleSave}
                  isLoading={isSaving}
                  className="flex-1"
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Save
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <>
            <Card variant="elevated" className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-3">Statistics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-primary-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Shirt className="w-4 h-4 text-primary-600" />
                    <span className="text-xs text-primary-600">Jobs Done</span>
                  </div>
                  <p className="text-2xl font-bold text-primary-800">{workerProfile?.jobsCompleted || 0}</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-xs text-amber-600">Rating</span>
                  </div>
                  <p className="text-2xl font-bold text-amber-700">
                    {workerProfile?.rating?.average?.toFixed(1) || '0.0'}
                  </p>
                </div>
              </div>
            </Card>

            <Button
              variant="danger"
              onClick={handleLogout}
              className="w-full"
              leftIcon={<LogOut className="w-5 h-5" />}
            >
              Logout
            </Button>
          </>
        )}
      </main>

      <BottomNav role="worker" />
    </div>
  );
}
