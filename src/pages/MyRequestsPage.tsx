import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Tabs, Empty, Spin } from 'antd';
import { apiClient } from '../services/apiClient';
import { RoomBookingItem, InventoryLoanItem, ScheduleChangeItem } from '../types/api';

export const MyRequestsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('rooms');
  const [roomBookings, setRoomBookings] = useState<RoomBookingItem[]>([]);
  const [inventoryLoans, setInventoryLoans] = useState<InventoryLoanItem[]>([]);
  const [scheduleChanges, setScheduleChanges] = useState<ScheduleChangeItem[]>([]);

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const [rbRes, ilRes, scRes]: any = await Promise.all([
        apiClient.get('/room-bookings'),
        apiClient.get('/inventory-loans'),
        apiClient.get('/schedule-changes'),
      ]);
      setRoomBookings(rbRes.data || []);
      setInventoryLoans(ilRes.data || []);
      setScheduleChanges(scRes.data || []);
    } catch (err) {
      console.error('Gagal memuat pengajuan saya:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const getStatusTag = (st: string) => {
    if (st === 'APPROVED') return <Tag color="green">DISETUJUI</Tag>;
    if (st === 'REJECTED') return <Tag color="red">DITOLAK</Tag>;
    if (st === 'CANCELLED') return <Tag color="default">DIBATALKAN</Tag>;
    return <Tag color="orange">MENUNGGU VERIFIKASI</Tag>;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Status Pengajuan & Riwayat Saya</h2>
        <p className="text-slate-500 text-sm">Pantau status persetujuan peminjaman ruangan, peminjaman barang, dan permohonan mutasi jadwal.</p>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        items={[
          { key: 'rooms', label: `Peminjaman Ruangan (${roomBookings.length})` },
          { key: 'inventory', label: `Peminjaman Inventaris (${inventoryLoans.length})` },
          { key: 'schedules', label: `Perubahan Jadwal (${scheduleChanges.length})` },
        ]}
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin size="large" tip="Memuat riwayat pengajuan..." />
        </div>
      ) : (
        <Card className="rounded-xl shadow-sm border-slate-200">
          {activeTab === 'rooms' && (
            <Table
              dataSource={roomBookings}
              rowKey="id"
              columns={[
                { title: 'ID', dataIndex: 'id', key: 'id', render: (id) => `#RB-${id}` },
                { title: 'Ruangan', key: 'room', render: (_, r) => `${r.room?.roomCode} - ${r.room?.roomName}` },
                { title: 'Tanggal', dataIndex: 'bookingDate', key: 'bookingDate' },
                { title: 'Waktu', key: 'time', render: (_, r) => `${r.startTime.slice(0, 5)} - ${r.endTime.slice(0, 5)}` },
                { title: 'Tujuan', dataIndex: 'purpose', key: 'purpose' },
                { title: 'Status', dataIndex: 'status', key: 'status', render: getStatusTag },
                { title: 'Catatan Penolakan', dataIndex: 'rejectionReason', key: 'rejectionReason', render: (t) => t || '-' },
              ]}
              locale={{ emptyText: <Empty description="Belum ada riwayat peminjaman ruangan." /> }}
            />
          )}

          {activeTab === 'inventory' && (
            <Table
              dataSource={inventoryLoans}
              rowKey="id"
              columns={[
                { title: 'ID', dataIndex: 'id', key: 'id', render: (id) => `#LOAN-${id}` },
                { title: 'Barang', key: 'item', render: (_, l) => `${l.item?.itemName} (${l.item?.itemCode})` },
                { title: 'Jumlah', dataIndex: 'quantity', key: 'quantity', render: (q) => `${q} unit` },
                { title: 'Periode Pinjam', key: 'period', render: (_, l) => `${l.loanDate} s.d. ${l.expectedReturnDate}` },
                { title: 'Keperluan', dataIndex: 'purpose', key: 'purpose' },
                { title: 'Status', dataIndex: 'status', key: 'status', render: getStatusTag },
                { title: 'Catatan Penolakan', dataIndex: 'rejectionReason', key: 'rejectionReason', render: (t) => t || '-' },
              ]}
              locale={{ emptyText: <Empty description="Belum ada riwayat peminjaman inventaris." /> }}
            />
          )}

          {activeTab === 'schedules' && (
            <Table
              dataSource={scheduleChanges}
              rowKey="id"
              columns={[
                { title: 'ID', dataIndex: 'id', key: 'id', render: (id) => `#SCR-${id}` },
                { title: 'Mata Kuliah', key: 'course', render: (_, s) => s.schedule?.course?.courseName || '-' },
                { title: 'Jadwal Baru', key: 'proposed', render: (_, s) => `${s.proposedStartTime.slice(0, 5)} - ${s.proposedEndTime.slice(0, 5)} (Ruang ${s.proposedRoom?.roomCode || s.proposedRoomId})` },
                { title: 'Alasan', dataIndex: 'reason', key: 'reason' },
                { title: 'Status', dataIndex: 'status', key: 'status', render: getStatusTag },
                { title: 'Catatan Penolakan', dataIndex: 'rejectionReason', key: 'rejectionReason', render: (t) => t || '-' },
              ]}
              locale={{ emptyText: <Empty description="Belum ada riwayat perubahan jadwal." /> }}
            />
          )}
        </Card>
      )}
    </div>
  );
};

