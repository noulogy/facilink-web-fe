import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Select, Space } from 'antd';
import { apiClient } from '../services/apiClient';
import { ScheduleItem } from '../types/api';

export const SchedulesPage: React.FC = () => {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | undefined>(undefined);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const url = selectedDay ? `/schedules?dayOfWeek=${selectedDay}` : '/schedules';
      const res: any = await apiClient.get(url);
      setSchedules(res.data || []);
    } catch (err) {
      console.error('Gagal mengambil jadwal perkuliahan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, [selectedDay]);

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Jadwal Kuliah Mingguan Resmi</h2>
          <p className="text-slate-500 text-sm">Informasi alokasi ruang dan waktu perkuliahan semester berjalan (PostgreSQL).</p>
        </div>

        <Space>
          <span className="text-sm font-medium text-slate-600">Filter Hari:</span>
          <Select
            allowClear
            placeholder="Semua Hari"
            className="w-40"
            value={selectedDay}
            onChange={(val) => setSelectedDay(val)}
          >
            <Select.Option value={1}>Senin</Select.Option>
            <Select.Option value={2}>Selasa</Select.Option>
            <Select.Option value={3}>Rabu</Select.Option>
            <Select.Option value={4}>Kamis</Select.Option>
            <Select.Option value={5}>Jumat</Select.Option>
            <Select.Option value={6}>Sabtu</Select.Option>
          </Select>
        </Space>
      </div>

      <Card className="rounded-xl shadow-sm border-slate-200">
        <Table
          loading={loading}
          dataSource={schedules}
          rowKey="id"
          columns={[
            {
              title: 'Hari',
              dataIndex: 'dayOfWeek',
              key: 'dayOfWeek',
              render: (d: number) => <Tag color="geekblue" className="font-semibold">{dayMap[d] || d}</Tag>,
            },
            {
              title: 'Waktu Kuliah',
              key: 'time',
              render: (_, s) => `${s.startTime.slice(0, 5)} - ${s.endTime.slice(0, 5)}`,
            },
            {
              title: 'Mata Kuliah',
              key: 'course',
              render: (_, s) => (
                <div>
                  <span className="font-semibold text-slate-800">{s.course?.courseName}</span>
                  <div className="text-xs text-slate-500">{s.course?.courseCode} ({s.course?.sks} SKS)</div>
                </div>
              ),
            },
            {
              title: 'Kelas',
              key: 'classGroup',
              render: (_, s) => <Tag color="blue">{s.classGroup?.classCode}</Tag>,
            },
            {
              title: 'Dosen Pengampu',
              key: 'lecturer',
              render: (_, s) => s.lecturer?.fullName,
            },
            {
              title: 'Ruangan',
              key: 'room',
              render: (_, s) => (
                <div>
                  <span className="font-medium text-slate-800">{s.room?.roomCode}</span>
                  <div className="text-xs text-slate-500">{s.room?.building}</div>
                </div>
              ),
            },
          ]}
          pagination={{ pageSize: 8 }}
        />
      </Card>
    </div>
  );
};

