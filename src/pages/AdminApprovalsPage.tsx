import React, { useState, useEffect } from 'react';
import { Card, Tag, Button, Space, Modal, Input, message, Alert, Tabs, Empty, Spin } from 'antd';
import { CheckOutlined, CloseOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { apiClient } from '../services/apiClient';
import { RoomBookingItem, InventoryLoanItem, ScheduleChangeItem } from '../types/api';

export const AdminApprovalsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('schedule-changes');
  const [scheduleChanges, setScheduleChanges] = useState<ScheduleChangeItem[]>([]);
  const [roomBookings, setRoomBookings] = useState<RoomBookingItem[]>([]);
  const [inventoryLoans, setInventoryLoans] = useState<InventoryLoanItem[]>([]);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectType, setRejectType] = useState<'schedule' | 'room' | 'inventory'>('schedule');
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchAllApprovals = async () => {
    setLoading(true);
    try {
      const [scRes, rbRes, ilRes]: any = await Promise.all([
        apiClient.get('/schedule-changes'),
        apiClient.get('/room-bookings'),
        apiClient.get('/inventory-loans'),
      ]);
      setScheduleChanges(scRes.data || []);
      setRoomBookings(rbRes.data || []);
      setInventoryLoans(ilRes.data || []);
    } catch (err) {
      console.error('Gagal memuat data approvals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllApprovals();
  }, []);

  const handleApproveSchedule = async (id: string) => {
    try {
      await apiClient.patch(`/schedule-changes/${id}/approve`);
      message.success(`Permohonan perubahan jadwal #${id} berhasil disetujui! Mutasi atomik jadwal resmi diterapkan.`);
      fetchAllApprovals();
    } catch (err: any) {
      message.error(err.message || 'Gagal menyetujui perubahan jadwal');
    }
  };

  const handleApproveRoom = async (id: string) => {
    try {
      await apiClient.patch(`/room-bookings/${id}/approve`);
      message.success(`Peminjaman ruangan #${id} berhasil disetujui!`);
      fetchAllApprovals();
    } catch (err: any) {
      message.error(err.message || 'Gagal menyetujui peminjaman ruangan');
    }
  };

  const handleApproveInventory = async (id: string) => {
    try {
      await apiClient.patch(`/inventory-loans/${id}/approve`);
      message.success(`Peminjaman inventaris #${id} berhasil disetujui!`);
      fetchAllApprovals();
    } catch (err: any) {
      message.error(err.message || 'Gagal menyetujui peminjaman barang');
    }
  };

  const openRejectModal = (type: 'schedule' | 'room' | 'inventory', id: string) => {
    setRejectType(type);
    setRejectTargetId(id);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      message.error('Alasan penolakan wajib diisi!');
      return;
    }
    try {
      if (rejectType === 'schedule') {
        await apiClient.patch(`/schedule-changes/${rejectTargetId}/reject`, { reason: rejectReason });
      } else if (rejectType === 'room') {
        await apiClient.patch(`/room-bookings/${rejectTargetId}/reject`, { reason: rejectReason });
      } else if (rejectType === 'inventory') {
        await apiClient.patch(`/inventory-loans/${rejectTargetId}/reject`, { reason: rejectReason });
      }
      message.info(`Permohonan #${rejectTargetId} berhasil ditolak.`);
      setRejectModalOpen(false);
      fetchAllApprovals();
    } catch (err: any) {
      message.error(err.message || 'Gagal menolak permohonan');
    }
  };

  const dayMap: Record<number, string> = {
    1: 'Senin',
    2: 'Selasa',
    3: 'Rabu',
    4: 'Kamis',
    5: 'Jumat',
    6: 'Sabtu',
    7: 'Minggu',
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Pusat Persetujuan Admin (Approvals)</h2>
        <p className="text-slate-500 text-sm">Validasi ganda permohonan peminjaman ruangan, inventaris, dan mutasi jadwal resmi (PostgreSQL Transaksional).</p>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        items={[
          {
            key: 'schedule-changes',
            label: `Perubahan Jadwal (${scheduleChanges.filter((x) => x.status === 'PENDING').length})`,
          },
          {
            key: 'room-bookings',
            label: `Peminjaman Ruangan (${roomBookings.filter((x) => x.status === 'PENDING').length})`,
          },
          {
            key: 'inventory-loans',
            label: `Peminjaman Inventaris (${inventoryLoans.filter((x) => x.status === 'PENDING').length})`,
          },
        ]}
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin size="large" tip="Memuat permohonan persetujuan..." />
        </div>
      ) : (
        <>
          {activeTab === 'schedule-changes' && (
            <Card title="Antrean Perubahan Jadwal Perkuliahan Resmi" className="shadow-sm rounded-xl">
              <Alert
                message="Proteksi Transaksional Aktif (ADR-010)"
                description="Persetujuan perubahan jadwal langsung memutasi jadwal resmi mingguan pada PostgreSQL, mencatat tanggal efektif, dan merekam snapshot kondisi lama guna melindungi data historis."
                type="info"
                showIcon
                className="mb-4"
              />

              {scheduleChanges.length === 0 ? (
                <Empty description="Tidak ada antrean perubahan jadwal perkuliahan." />
              ) : (
                <div className="space-y-4">
                  {scheduleChanges.map((item) => (
                    <Card key={item.id} type="inner" className="bg-slate-50/70 border border-slate-200">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Tag color={item.status === 'PENDING' ? 'orange' : item.status === 'APPROVED' ? 'green' : 'red'} className="font-semibold">
                              SCR-{item.id} • {item.status}
                            </Tag>
                            <span className="font-bold text-slate-800">
                              {item.schedule?.course?.courseName || 'Mata Kuliah'} ({item.schedule?.course?.courseCode || '-'})
                            </span>
                            <span className="text-xs text-slate-500">• Kelas {item.schedule?.classGroup?.classCode} • {item.schedule?.lecturer?.fullName}</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-slate-200 text-sm">
                            <div>
                              <span className="text-xs text-slate-400 font-bold block uppercase">Jadwal Asal:</span>
                              <span className="font-semibold text-rose-600 line-through">
                                {dayMap[item.schedule?.dayOfWeek || 1]}, {item.schedule?.startTime.slice(0, 5)} - {item.schedule?.endTime.slice(0, 5)} ({item.schedule?.room?.roomCode})
                              </span>
                            </div>
                            <div>
                              <span className="text-xs text-slate-400 font-bold block uppercase">Jadwal Usulan Baru:</span>
                              <span className="font-semibold text-emerald-600 flex items-center gap-1">
                                <ArrowRightOutlined className="text-xs" /> {dayMap[item.proposedDayOfWeek]}, {item.proposedStartTime.slice(0, 5)} - {item.proposedEndTime.slice(0, 5)} ({item.proposedRoom?.roomCode || `R-${item.proposedRoomId}`})
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600">
                            <span className="font-semibold">Alasan Pemohon:</span> {item.reason}
                          </p>
                        </div>

                        {item.status === 'PENDING' && (
                          <Space className="self-end md:self-center">
                            <Button
                              type="primary"
                              icon={<CheckOutlined />}
                              className="bg-emerald-600 hover:bg-emerald-500 font-semibold"
                              onClick={() => handleApproveSchedule(item.id)}
                            >
                              Setujui & Mutasikan
                            </Button>
                            <Button
                              danger
                              icon={<CloseOutlined />}
                              onClick={() => openRejectModal('schedule', item.id)}
                            >
                              Tolak
                            </Button>
                          </Space>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'room-bookings' && (
            <Card title="Antrean Peminjaman Ruangan Non-Perkuliahan" className="shadow-sm rounded-xl">
              {roomBookings.length === 0 ? (
                <Empty description="Tidak ada permohonan peminjaman ruangan." />
              ) : (
                <div className="space-y-4">
                  {roomBookings.map((b) => (
                    <Card key={b.id} type="inner" className="bg-slate-50/70 border border-slate-200">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Tag color={b.status === 'PENDING' ? 'orange' : b.status === 'APPROVED' ? 'green' : 'red'}>
                              RB-{b.id} • {b.status}
                            </Tag>
                            <span className="font-bold text-slate-800">{b.room?.roomCode} - {b.room?.roomName}</span>
                          </div>
                          <div className="text-sm text-slate-600">
                            Tanggal: <span className="font-semibold">{b.bookingDate}</span> ({b.startTime.slice(0, 5)} - {b.endTime.slice(0, 5)}) • Jumlah Peserta: {b.expectedAttendees} orang
                          </div>
                          <p className="text-xs text-slate-500"><span className="font-semibold">Tujuan:</span> {b.purpose}</p>
                        </div>

                        {b.status === 'PENDING' && (
                          <Space>
                            <Button
                              type="primary"
                              icon={<CheckOutlined />}
                              className="bg-emerald-600 hover:bg-emerald-500"
                              onClick={() => handleApproveRoom(b.id)}
                            >
                              Setujui
                            </Button>
                            <Button
                              danger
                              icon={<CloseOutlined />}
                              onClick={() => openRejectModal('room', b.id)}
                            >
                              Tolak
                            </Button>
                          </Space>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'inventory-loans' && (
            <Card title="Antrean Peminjaman Inventaris Fasilitas" className="shadow-sm rounded-xl">
              {inventoryLoans.length === 0 ? (
                <Empty description="Tidak ada permohonan peminjaman inventaris." />
              ) : (
                <div className="space-y-4">
                  {inventoryLoans.map((l) => (
                    <Card key={l.id} type="inner" className="bg-slate-50/70 border border-slate-200">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Tag color={l.status === 'PENDING' ? 'orange' : l.status === 'APPROVED' ? 'green' : 'red'}>
                              LOAN-{l.id} • {l.status}
                            </Tag>
                            <span className="font-bold text-slate-800">{l.item?.itemName} ({l.item?.itemCode})</span>
                            <span className="text-xs text-slate-500">Jumlah: {l.quantity} unit</span>
                          </div>
                          <div className="text-sm text-slate-600">
                            Periode: <span className="font-semibold">{l.loanDate}</span> s.d. <span className="font-semibold">{l.expectedReturnDate}</span>
                          </div>
                          <p className="text-xs text-slate-500"><span className="font-semibold">Keperluan:</span> {l.purpose}</p>
                        </div>

                        {l.status === 'PENDING' && (
                          <Space>
                            <Button
                              type="primary"
                              icon={<CheckOutlined />}
                              className="bg-emerald-600 hover:bg-emerald-500"
                              onClick={() => handleApproveInventory(l.id)}
                            >
                              Setujui Peminjaman
                            </Button>
                            <Button
                              danger
                              icon={<CloseOutlined />}
                              onClick={() => openRejectModal('inventory', l.id)}
                            >
                              Tolak
                            </Button>
                          </Space>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          )}
        </>
      )}

      <Modal
        title={`Tolak Permohonan #${rejectTargetId}`}
        open={rejectModalOpen}
        onOk={handleRejectConfirm}
        onCancel={() => setRejectModalOpen(false)}
        okText="Kirim Penolakan"
        okButtonProps={{ danger: true }}
      >
        <p className="text-sm text-slate-600 mb-2">Tuliskan alasan resmi penolakan untuk pemohon:</p>
        <Input.TextArea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Misal: Dosen berhalangan / Stok alat sedang dalam perbaikan berkala"
        />
      </Modal>
    </div>
  );
};

