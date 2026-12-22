import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'error';

interface ToastState {
  id: number;
  message: string | null;
  tone: ToastTone;
}

export const useToast = create<ToastState>(() => ({
  id: 0,
  message: null,
  tone: 'info',
}));

/** Short message at the bottom of the screen; a new one replaces the old one. */
export const showToast = (message: string, tone: ToastTone = 'info') =>
  useToast.setState(state => ({ id: state.id + 1, message, tone }));

export const hideToast = () => useToast.setState({ message: null });
