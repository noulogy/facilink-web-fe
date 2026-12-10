import React, { useState, useEffect } from 'react';
import { Card, Form, Select, Checkbox, Button, Tag, Skeleton, Empty, message } from 'antd';
import { SwapOutlined, CheckCircleOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { AlternativeCandidate, ScheduleItem } from '../types/api';
import { apiClient } from '../services/apiClient';

export const AlternativeSchedulePage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('1');
  const [preferredDays, setPreferredDays] = useState<number[]>([4, 5]);
  const [candidates, setCandidates] = useState<AlternativeCandidate[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const fetchSchedules = async () => {
      setLoadingSchedules(true);
      try {
        const res: any = await apiClient.get('/schedules');
        if (res.data && res.data.length > 0) {
          setSchedules(res.data);
          setSelectedScheduleId(res.data[0].id);
        }
      } catch (err) {
        console.error('Gagal mengambil daftar jadwal:', err);
      } finally {
        setLoadingSchedules(false);
      }
    };
    fetchSchedules();
  }, []);

  const onSearch = async () => {
    if (!selectedScheduleId) {
      message.error('Silakan pilih jadwal perkuliahan terlebih dahulu');
      return;
    }
    setLoading(true);
    setHasSearched(true);
    try {
      const res: any = await apiClient.post('/schedules/find-alternatives', {
        scheduleId: parseInt(selectedScheduleId, 10),
        preferredDays,
      });
      setCandidates(res.data || []);
      message.success(`Ditemukan ${res.data?.length || 0} slot alternatif bebas bentrok!`);
    } catch (err: any) {
      message.error(err.message || 'Gagal mencari alternatif jadwal');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyScheduleChange = async (c: AlternativeCandidate) => {
    try {
      await apiClient.post('/schedule-changes', {
        scheduleId: c.scheduleId,
        proposedDayOfWeek: c.dayOfWeek,
        proposedStartTime: `${c.startTime}:00`,
        proposedEndTime: `${c.endTime}:00`,
        proposedRoomId: c.roomId,
        reason: 'Pengajuan perubahan jadwal kuliah dari rekomendasi alternatif',
      });
      message.success(`Pengajuan pindah ke ${c.dayName} ${c.startTime} di ruangan ${c.roomCode} berhasil dikirim ke Admin!`);
    } catch (err: any) {
      message.error(err.message || 'Gagal mengajukan perubahan jadwal');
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
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Pencarian Alternatif Jadwal Kuliah</h2>
        <p className="text-slate-500 text-sm">Algoritma otomatis bebas bentrok dengan skoring preferensi (Live API & PostgreSQL).</p>
      </div>

      <Card className="shadow-sm rounded-xl">
        <Form layout="vertical">
          <Form.Item label="Pilih Sesi Jadwal yang Akan Dipindahkan" required>
            <Select
              loading={loadingSchedules}
              value={selectedScheduleId}
              onChange={(val) => setSelectedScheduleId(val)}
              size="large"
            >
              {schedules.map((s) => (
                <Select.Option key={s.id} value={s.id}>
                  [{s.course?.courseCode}] {s.course?.courseName} ({dayMap[s.dayOfWeek]} {s.startTime.slice(0, 5)} - {s.endTime.slice(0, 5)}) — Kelas {s.classGroup?.classCode} — {s.room?.roomCode}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="Preferensi Hari Perkuliahan">
            <Checkbox.Group
              options={[
                { label: 'Senin', value: 1 },
                { label: 'Selasa', value: 2 },
                { label: 'Rabu', value: 3 },
                { label: 'Kamis', value: 4 },
                { label: 'Jumat', value: 5 },
                { label: 'Sabtu', value: 6 },
              ]}
              value={preferredDays}
              onChange={(checked) => setPreferredDays(checked as number[])}
            />
          </Form.Item>

          <Button
            type="primary"
            icon={<SwapOutlined />}
            size="large"
            onClick={onSearch}
            loading={loading}
            className="bg-sky-600 hover:bg-sky-500 font-semibold"
          >
            Jalankan Algoritma Pencarian Alternatif
          </Button>
        </Form>
      </Card>

      {/* State: Loading */}
      {loading && (
        <Card className="rounded-xl">
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      )}

      {/* State: Hasil / Empty */}
      {!loading && hasSearched && candidates.length === 0 && (
        <Card className="rounded-xl">
          <Empty description="Tidak ditemukan slot alternatif yang memenuhi seluruh kriteria bebas bentrok pada PostgreSQL." />
        </Card>
      )}

      {!loading && candidates.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-700">Rekomendasi Kandidat Jadwal ({candidates.length} Pilihan Terbaik)</h3>
            <span className="text-xs text-slate-500">Diurutkan berdasarkan skor prioritas kecocokan</span>
          </div>

          {candidates.slice(0, 10).map((c, idx) => (
            <Card key={idx} className="shadow-sm rounded-xl border border-slate-200 hover:border-sky-300 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Tag color="gold" icon={<ThunderboltOutlined />} className="font-bold">
                      Skor Prioritas: {c.score}
                    </Tag>
                    <span className="font-bold text-lg text-slate-800">
                      {c.dayName}, {c.startTime} - {c.endTime}
                    </span>
                    <span className="text-xs text-slate-500">({c.durationMinutes} menit)</span>
                  </div>

                  <div className="text-sm text-slate-600">
                    <span className="font-medium text-slate-800">{c.roomCode} ({c.roomName})</span> • {c.building} • Kapasitas: {c.roomCapacity} kursi (Rombel: {c.studentCount} mhs)
                  </div>

                  <p className="text-xs text-sky-800 bg-sky-50 py-1 px-2.5 rounded-lg inline-block border border-sky-100">
                    {c.explanation}
                  </p>
                </div>

                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  className="bg-emerald-600 hover:bg-emerald-500 font-semibold"
                  onClick={() => handleApplyScheduleChange(c)}
                >
                  Ajukan Jadwal Ini
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

