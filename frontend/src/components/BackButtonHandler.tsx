import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';
import { Dialog } from '@capacitor/dialog';
import { toast } from 'react-hot-toast';

/**
 * Central handler for Android hardware back button.
 * Implements navigation, exit flow, double‑press on home, quiz confirmation
 * and modal closing logic.
 */
export const BackButtonHandler: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const lastBackPress = useRef<number>(0);

  // Helper to attempt closing any open modal/dialog.
  const closeOpenModal = (): boolean => {
    // Heuristic: look for elements that are likely to be a modal or bottom sheet.
    const modal = document.querySelector('[data-modal-open="true"], .modal-open, .bottom-sheet-open, .modal, .bottom-sheet');
    if (modal) {
      // Try to trigger a close action via a button inside the modal.
      const closeBtn = modal.querySelector('[data-close], .close-button, .modal-close');
      if (closeBtn) {
        (closeBtn as HTMLElement).click();
      } else {
        // Dispatch a generic close event – modal components may listen for this.
        modal.dispatchEvent(new Event('close'));
      }
      return true;
    }
    return false;
  };

  useEffect(() => {
    const backListenerPromise = CapacitorApp.addListener('backButton', async () => {
      // 1️⃣ If a modal is open, close it first.
      if (closeOpenModal()) {
        return;
      }

      const path = location.pathname;

      // 2️⃣ Quiz in‑progress pages – show confirmation dialog.
      if (path.includes('/quiz-attempt') || path.includes('/quiz')) {
        const result = await Dialog.confirm({
          title: 'Leave Quiz',
          message: 'Are you sure you want to leave this quiz?',
        });
        if (result.value) {
          // Navigate back to a safe screen, e.g., dashboard.
          navigate('/dashboard');
        }
        return;
      }

      // 3️⃣ Login screen – explicit exit confirmation.
      if (path === '/login') {
        const result = await Dialog.confirm({
          title: 'Exit App',
          message: 'Do you want to exit the app?',
        });
        if (result.value) {
          CapacitorApp.exitApp();
        }
        return;
      }

      // 4️⃣ Home/Dashboard – double press to exit.
      if (path === '/' || path === '/dashboard') {
        const now = Date.now();
        if (now - lastBackPress.current < 2000) {
          CapacitorApp.exitApp();
        } else {
          lastBackPress.current = now;
          toast('Press back again to exit');
        }
        return;
      }

      // 5️⃣ Default – let React Router go back if possible.
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        // No history left – exit the app.
        CapacitorApp.exitApp();
      }
    });

    return () => {
      backListenerPromise.then(listener => listener.remove());
    };
  }, [location.pathname, navigate]);

  return null;
};
