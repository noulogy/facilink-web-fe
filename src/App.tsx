import React, { useState, useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { LoginPage } from './pages/LoginPage';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { AlternativeSchedulePage } from './pages/AlternativeSchedulePage';
import { AdminApprovalsPage } from './pages/AdminApprovalsPage';
import { RoomsPage } from './pages/RoomsPage';
import { SchedulesPage } from './pages/SchedulesPage';
import { InventoryPage } from './pages/InventoryPage';
import { MyRequestsPage } from './pages/MyRequestsPage';

export const App: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const [currentRoute, setCurrentRoute] = useState<string>('dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '') || 'dashboard';
      setCurrentRoute(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (!isAuthenticated && currentRoute !== 'login') {
    return <LoginPage />;
  }

  if (currentRoute === 'login') {
    return <LoginPage />;
  }

  const navigateTo = (key: string) => {
    window.location.hash = `#/${key}`;
  };

  return (
    <AppShell activeKey={currentRoute} onNavigate={navigateTo}>
      {currentRoute === 'dashboard' && <DashboardPage />}
      {currentRoute === 'rooms' && <RoomsPage />}
      {currentRoute === 'schedules' && <SchedulesPage />}
      {currentRoute === 'alternatives' && <AlternativeSchedulePage />}
      {currentRoute === 'inventory' && <InventoryPage />}
      {currentRoute === 'my-requests' && (
        user?.role !== 'ADMIN' ? (
          <MyRequestsPage />
        ) : (
          <div className="bg-white p-8 rounded-xl shadow-sm text-center">
            <h3 className="text-lg font-bold text-rose-600">Akses Ditolak</h3>
            <p className="text-slate-500 text-sm mt-1">Halaman pengajuan saya hanya dapat diakses oleh pengguna (User).</p>
          </div>
        )
      )}
      {currentRoute === 'approvals' && (
        user?.role === 'ADMIN' ? (
          <AdminApprovalsPage />
        ) : (
          <div className="bg-white p-8 rounded-xl shadow-sm text-center">
            <h3 className="text-lg font-bold text-rose-600">Akses Ditolak</h3>
            <p className="text-slate-500 text-sm mt-1">Halaman persetujuan hanya dapat diakses oleh Administrator.</p>
          </div>
        )
      )}
      {!['dashboard', 'rooms', 'schedules', 'alternatives', 'inventory', 'my-requests', 'approvals'].includes(currentRoute) && (
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <h3 className="text-lg font-bold text-slate-700 capitalize">Halaman Tidak Ditemukan</h3>
          <p className="text-slate-500 text-sm mt-1">Silakan pilih menu yang tersedia pada navigasi samping.</p>
        </div>
      )}
    </AppShell>
  );
};

export default App;

