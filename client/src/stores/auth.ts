import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  phone: string;
  name: string | null;
  role: 'worker' | 'customer' | 'admin';
  avatar: string | null;
}

interface WorkerProfile {
  serviceType?: string;
  pricing?: {
    perShirt: number;
    perPant: number;
    minimum: number;
  };
  location?: {
    city: string;
    locality: string;
  };
  workScore?: number;
  jobsCompleted?: number;
  totalEarnings?: number;
  rating?: {
    average: number;
    count: number;
  };
  isVerified?: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  workerProfile: WorkerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: User, workerProfile?: WorkerProfile | null | undefined) => void;
  setWorkerProfile: (profile: WorkerProfile) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      workerProfile: null,
      isAuthenticated: false,
      isLoading: false,
      setAuth: (token, user, workerProfile = null) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('karmlink_token', token);
          localStorage.setItem('karmlink_user', JSON.stringify(user));
        }
        set({ token, user, workerProfile, isAuthenticated: true, isLoading: false });
      },
      setWorkerProfile: (profile) => set({ workerProfile: profile }),
      setLoading: (loading) => set({ isLoading: loading }),
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('karmlink_token');
          localStorage.removeItem('karmlink_user');
        }
        set({ token: null, user: null, workerProfile: null, isAuthenticated: false });
      },
      updateUser: (data) => set((state) => ({
        user: state.user ? { ...state.user, ...data } : null
      })),
    }),
    {
      name: 'karmlink_auth',
    }
  )
);

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface ToastState {
  toasts: Toast[];
  addToast: (type: Toast['type'], message: string) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (type, message) => {
    const id = Math.random().toString(36).substring(7);
    set((state) => ({
      toasts: [...state.toasts, { id, type, message }]
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id)
      }));
    }, 3000);
  },
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id)
  })),
}));
