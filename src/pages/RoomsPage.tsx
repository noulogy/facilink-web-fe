import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, DatePicker, TimePicker, InputNumber, Input, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { apiClient } from '../services/apiClient';
import { RoomItem } from '../types/api';
import dayjs from 'dayjs';

export const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res: any = await apiClient.get('/rooms');
      setRooms(res.data || []);
    } catch (err) {
      console.error('Gagal mengambil daftar ruangan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleOpenBooking = (room: RoomItem) => {
    setSelectedRoom(room);
    form.resetFields();
    form.setFieldsValue({
      roomId: room.id,
      expectedAttendees: Math.min(20, room.capacity),
    });
    setBookingModalOpen(true);
  };

  const handleBookingSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      await apiClient.post('/room-bookings', {
        roomId: parseInt(values.roomId, 10),
        bookingDate: values.bookingDate.format('YYYY-MM-DD'),
        startTime: `${values.timeRange[0].format('HH:mm')}:00`,
        endTime: `${values.timeRange[1].format('HH:mm')}:00`,
        expectedAttendees: values.expectedAttendees,
        purpose: values.purpose,
      });
      message.success('Permohonan peminjaman ruangan berhasil diajukan ke Admin!');
      setBookingModalOpen(false);
    } catch (err: any) {
      message.error(err.message || 'Gagal mengajukan peminjaman ruangan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Katalog Data Ruangan & Fasilitas</h2>
          <p className="text-slate-500 text-sm">Informasi kapasitas, lokasi gedung, serta pengajuan peminjaman ruangan (PostgreSQL).</p>
        </div>
      </div>

      <Card className="rounded-xl shadow-sm border-slate-200">
        <Table
          loading={loading}
          dataSource={rooms}
          rowKey="id"
          columns={[
            {
              title: 'Kode Ruang',
              dataIndex: 'roomCode',
              key: 'roomCode',
              render: (code: string) => <Tag color="blue" className="font-bold">{code}</Tag>,
            },
            {
              title: 'Nama Ruangan',
              dataIndex: 'roomName',
              key: 'roomName',
              render: (name: string, r: RoomItem) => (
                <div>
                  <div className="font-semibold text-slate-800">{name}</div>
                  <div className="text-xs text-slate-500">{r.description}</div>
                </div>
              ),
            },
            {
              title: 'Gedung & Lantai',
              key: 'building',
              render: (_: any, r: RoomItem) => (
                <span>{r.building} • Lt. {r.floor}</span>
              ),
            },
            {
              title: 'Kapasitas',
              dataIndex: 'capacity',
              key: 'capacity',
              render: (cap: number) => <Tag color="cyan">{cap} Kursi</Tag>,
            },
            {
              title: 'Aksi',
              key: 'action',
              render: (_: any, r: RoomItem) => (
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => handleOpenBooking(r)}
                  className="bg-sky-600 hover:bg-sky-500"
                >
                  Ajukan Pinjam
                </Button>
              ),
            },
          ]}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      <Modal
        title={`Pengajuan Peminjaman: ${selectedRoom?.roomCode} (${selectedRoom?.roomName})`}
        open={bookingModalOpen}
        onCancel={() => setBookingModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleBookingSubmit} className="mt-4">
          <Form.Item name="roomId" hidden>
            <Input />
          </Form.Item>

          <Form.Item
            name="bookingDate"
            label="Tanggal Pemakaian Ruangan"
            rules={[{ required: true, message: 'Tanggal pemakaian wajib diisi' }]}
          >
            <DatePicker className="w-full" size="large" format="YYYY-MM-DD" disabledDate={(c) => c && c < dayjs().startOf('day')} />
          </Form.Item>

          <Form.Item
            name="timeRange"
            label="Rentang Waktu (Mulai - Selesai)"
            rules={[{ required: true, message: 'Rentang waktu wajib diisi' }]}
          >
            <TimePicker.RangePicker format="HH:mm" minuteStep={15} className="w-full" size="large" />
          </Form.Item>

          <Form.Item
            name="expectedAttendees"
            label={`Jumlah Peserta (Maks: ${selectedRoom?.capacity} orang)`}
            rules={[
              { required: true, message: 'Jumlah peserta wajib diisi' },
              {
                validator: async (_, val) => {
                  if (val && selectedRoom && val > selectedRoom.capacity) {
                    return Promise.reject(new Error(`Jumlah peserta melebihi kapasitas ruangan (${selectedRoom.capacity})`));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber min={1} max={selectedRoom?.capacity} className="w-full" size="large" />
          </Form.Item>

          <Form.Item
            name="purpose"
            label="Tujuan & Urgensi Pemakaian Ruangan"
            rules={[{ required: true, message: 'Tujuan pemakaian wajib diisi' }]}
          >
            <Input.TextArea rows={3} placeholder="Misal: Seminar Mahasiswa atau Rapat Koordinasi Panitia" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setBookingModalOpen(false)}>Batal</Button>
            <Button type="primary" htmlType="submit" loading={submitting} className="bg-sky-600 hover:bg-sky-500 font-semibold">
              Kirim Permohonan
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
