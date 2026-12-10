import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, DatePicker, InputNumber, Input, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { apiClient } from '../services/apiClient';
import { InventoryItemModel } from '../types/api';
import dayjs from 'dayjs';

export const InventoryPage: React.FC = () => {
  const [items, setItems] = useState<InventoryItemModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItemModel | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res: any = await apiClient.get('/inventory');
      setItems(res.data || []);
    } catch (err) {
      console.error('Gagal mengambil data inventaris:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleOpenLoan = (item: InventoryItemModel) => {
    setSelectedItem(item);
    form.resetFields();
    form.setFieldsValue({
      itemId: item.id,
      quantity: 1,
    });
    setLoanModalOpen(true);
  };

  const handleLoanSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      await apiClient.post('/inventory-loans', {
        itemId: parseInt(values.itemId, 10),
        quantity: values.quantity,
        loanDate: values.dateRange[0].format('YYYY-MM-DD'),
        expectedReturnDate: values.dateRange[1].format('YYYY-MM-DD'),
        purpose: values.purpose,
      });
      message.success('Permohonan peminjaman inventaris berhasil diajukan ke Admin!');
      setLoanModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      message.error(err.message || 'Gagal mengajukan peminjaman barang');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Katalog Sirkulasi Inventaris Kampus</h2>
        <p className="text-slate-500 text-sm">Peminjaman alat pendukung kegiatan, pemantauan stok tersedia, dan konsistensi sirkulasi.</p>
      </div>

      <Card className="rounded-xl shadow-sm border-slate-200">
        <Table
          loading={loading}
          dataSource={items}
          rowKey="id"
          columns={[
            {
              title: 'Kode Barang',
              dataIndex: 'itemCode',
              key: 'itemCode',
              render: (code: string) => <Tag color="geekblue" className="font-bold">{code}</Tag>,
            },
            {
              title: 'Nama Barang',
              dataIndex: 'itemName',
              key: 'itemName',
              render: (name: string, it: InventoryItemModel) => (
                <div>
                  <div className="font-semibold text-slate-800">{name}</div>
                  <div className="text-xs text-slate-500">{it.conditionNotes || 'Kondisi baik'}</div>
                </div>
              ),
            },
            {
              title: 'Total Stok',
              dataIndex: 'totalQuantity',
              key: 'totalQuantity',
              render: (tot: number) => <span>{tot} unit</span>,
            },
            {
              title: 'Stok Tersedia',
              dataIndex: 'availableQuantity',
              key: 'availableQuantity',
              render: (avail: number) => (
                <Tag color={avail > 0 ? 'green' : 'red'}>
                  {avail > 0 ? `${avail} unit siap pinjam` : 'Stok Kosong'}
                </Tag>
              ),
            },
            {
              title: 'Aksi',
              key: 'action',
              render: (_: any, it: InventoryItemModel) => (
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  disabled={it.availableQuantity <= 0}
                  onClick={() => handleOpenLoan(it)}
                  className="bg-emerald-600 hover:bg-emerald-500 font-semibold"
                >
                  Pinjam Alat
                </Button>
              ),
            },
          ]}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      <Modal
        title={`Pengajuan Pinjam Barang: ${selectedItem?.itemName} (${selectedItem?.itemCode})`}
        open={loanModalOpen}
        onCancel={() => setLoanModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleLoanSubmit} className="mt-4">
          <Form.Item name="itemId" hidden>
            <Input />
          </Form.Item>

          <Form.Item
            name="quantity"
            label={`Jumlah Pinjam (Stok Tersedia: ${selectedItem?.availableQuantity} unit)`}
            rules={[
              { required: true, message: 'Jumlah pinjam wajib diisi' },
              {
                validator: async (_, val) => {
                  if (val && selectedItem && val > selectedItem.availableQuantity) {
                    return Promise.reject(new Error(`Jumlah melebihi stok yang tersedia (${selectedItem.availableQuantity})`));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber min={1} max={selectedItem?.availableQuantity} className="w-full" size="large" />
          </Form.Item>

          <Form.Item
            name="dateRange"
            label="Periode Peminjaman (Tanggal Pinjam - Tanggal Pengembalian)"
            rules={[{ required: true, message: 'Periode peminjaman wajib diisi' }]}
          >
            <DatePicker.RangePicker className="w-full" size="large" disabledDate={(c) => c && c < dayjs().startOf('day')} />
          </Form.Item>

          <Form.Item
            name="purpose"
            label="Keperluan & Penanggung Jawab"
            rules={[{ required: true, message: 'Keperluan peminjaman wajib diisi' }]}
          >
            <Input.TextArea rows={3} placeholder="Misal: Seminar Himpunan Mahasiswa di Lab Komputer" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-6">
            <Button onClick={() => setLoanModalOpen(false)}>Batal</Button>
            <Button type="primary" htmlType="submit" loading={submitting} className="bg-emerald-600 hover:bg-emerald-500 font-semibold">
              Kirim Pengajuan
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

