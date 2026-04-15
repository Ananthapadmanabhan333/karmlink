'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, LogOut, Edit2, Check, X, User } from 'lucide-react';
import { Card, Avatar, Badge } from '@/components/ui/Elements';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { BottomNav } from '@/components/ui/BottomNav';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/auth';

export default function CustomerProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { addToast } = useToastStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-primary-800 text-white px-4 py-6">
        <h1 className="text-xl font-bold">My Profile</h1>
      </header>

      <main className="px-4 py-4">
        <Card variant="elevated" className="mb-4">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name} src={user?.avatar} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{user?.name || 'Customer'}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="primary">Customer</Badge>
              </div>
            </div>
          </div>
        </Card>

        <Card variant="elevated" className="mb-4">
          <h3 className="font-semibold text-gray-900 mb-3">Account Details</h3>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-gray-600">
              <User className="w-5 h-5" />
              <span>{user?.name || 'Not set'}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Phone className="w-5 h-5" />
              <span>+91 {user?.phone}</span>
            </div>
          </div>
        </Card>

        <Card variant="elevated" className="mb-4">
          <h3 className="font-semibold text-gray-900 mb-3">How KarmLink Works</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary-700">1</span>
              </div>
              <p>Find nearby ironing workers based on your location</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary-700">2</span>
              </div>
              <p>Check their ratings, Work Score, and pricing</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary-700">3</span>
              </div>
              <p>Book a service at your preferred time</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary-700">4</span>
              </div>
              <p>Rate your experience to help others</p>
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
      </main>

      <BottomNav role="customer" />
    </div>
  );
}
