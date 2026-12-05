import './Toast.css';
import { Toaster } from 'react-hot-toast';

export default function Toast() {
  return (
    <div className="ev-toast-root">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3800,
          className: 'ev-toast-item',
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </div>
  );
}

