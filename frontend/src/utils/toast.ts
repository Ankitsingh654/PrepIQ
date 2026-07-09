import { toast } from 'react-hot-toast';

export const showSuccess = (msg: string) =>
  toast.success(msg, { duration: 3000, position: 'bottom-center' });

export const showError = (msg: string) =>
  toast.error(msg, { duration: 3000, position: 'bottom-center' });

export const showInfo = (msg: string) =>
  toast(msg, { icon: 'ℹ️', duration: 3000, position: 'bottom-center' });

export const showWarning = (msg: string) =>
  toast(msg, { icon: '⚠️', duration: 3000, position: 'bottom-center' });
