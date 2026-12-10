import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Spin } from 'antd';
import {
  AppstoreOutlined,
  CalendarOutlined,
  InboxOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';
import { apiClient } from '../services/apiClient';
import { AdminDashboardData, UserDashboardData } from '../types/api';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';
  const [loading, setLoading] = useState(true);
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null);
  const [userData, setUserData] = useState<UserDashboardData | null>(null);
  const [recentSchedules, setRecentSchedules] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        if (isAdmin) {
          const res: any = await apiClient.get('/dashboard/admin');
          setAdminData(res.data);
        } else {
          const res: any = await apiClient.get('/dashboard/user');
          setUserData(res.data);
        }

        const schedulesRes: any = await apiClient.get('/schedules');
        if (schedulesRes.data) {
          const dayMap: Record<number, string> = {
            1: 'Senin',
            2: 'Selasa',
            3: 'Rabu',
            4: 'Kamis',
            5: 'Jumat',
            6: 'Sabtu',
            7: 'Minggu',
          };
          setRecentSchedules(
            schedulesRes.data.map((s: any) => ({
              key: s.id,
              time: `${dayMap[s.dayOfWeek] || 'Hari'}, ${s.startTime.slice(0, 5)} - ${s.endTime.slice(0, 5)}`,
              activity: `${s.course?.courseName || 'Kuliah'} (${s.course?.courseCode || '-'})`,
              room: `${s.room?.roomCode || '-'} - ${s.room?.roomName || '-'}`,
              classGroup: s.classGroup?.classCode || '-',
              lecturer: s.lecturer?.fullName || '-',
            })),
          );
        }
      } catch (err) {
        console.error('Gagal mengambil data dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spin size="large" tip="Memuat data live dashboard dari PostgreSQL..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Selamat Datang, {user?.fullName || 'Pengguna'}!
        </h2>
        <p className="text-slate-500 text-sm">
          {isAdmin
            ? 'Ringkasan operasional fasilitas, inventaris, dan antrean persetujuan kampus (Realtime PostgreSQL).'
            : 'Pantau ketersediaan fasilitas dan status pengajuan peminjaman Anda (Realtime PostgreSQL).'}
        </p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl shadow-sm border-slate-200">
            <Statistic
              title="Ruangan Aktif"
              value={isAdmin ? adminData?.activeRooms ?? 0 : userData?.activeRooms ?? 0}
              suffix={isAdmin ? `/ ${adminData?.totalRooms ?? 0}` : undefined}
              prefix={<AppstoreOutlined className="text-sky-600 mr-2" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl shadow-sm border-slate-200">
            <Statistic
              title="Jadwal Kuliah Aktif"
              value={isAdmin ? adminData?.totalActiveSchedules ?? 0 : userData?.totalActiveSchedules ?? 0}
              prefix={<CalendarOutlined className="text-indigo-600 mr-2" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl shadow-sm border-slate-200">
            <Statistic
              title={isAdmin ? 'Stok Inventaris Tersedia' : 'Peminjaman Ruangan Disetujui'}
              value={isAdmin ? adminData?.availableQuantityItems ?? 0 : userData?.myApprovedBookings ?? 0}
              suffix={isAdmin ? `/ ${adminData?.totalQuantityItems ?? 0}` : undefined}
              prefix={<InboxOutlined className="text-emerald-600 mr-2" />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="rounded-xl shadow-sm border-slate-200">
            <Statistic
              title={isAdmin ? 'Antrean Persetujuan (Pending)' : 'Pengajuan Ruangan Menunggu'}
              value={isAdmin ? adminData?.totalPendingApprovals ?? 0 : userData?.myPendingBookings ?? 0}
              prefix={<ClockCircleOutlined className="text-amber-500 mr-2" />}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Jadwal Perkuliahan Resmi Aktif" className="rounded-xl shadow-sm border-slate-200">
        <Table
          dataSource={recentSchedules}
          columns={[
            { title: 'Waktu / Hari', dataIndex: 'time', key: 'time' },
            { title: 'Mata Kuliah', dataIndex: 'activity', key: 'activity' },
            { title: 'Kelas', dataIndex: 'classGroup', key: 'classGroup', render: (c: string) => <Tag color="blue">{c}</Tag> },
            { title: 'Dosen Pengampu', dataIndex: 'lecturer', key: 'lecturer' },
            { title: 'Ruangan', dataIndex: 'room', key: 'room' },
          ]}
          pagination={{ pageSize: 5 }}
          locale={{ emptyText: 'Belum ada jadwal perkuliahan terdaftar' }}
        />
      </Card>
    </div>
  );
};

