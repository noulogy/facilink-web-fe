import React, { useState } from 'react';
import { Card, Form, Input, Button, Alert, Tag } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';
import { apiClient } from '../services/apiClient';

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const loginAction = useAuthStore((s) => s.login);

  const onFinish = async (values: any) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res: any = await apiClient.post('/auth/login', {
        username: values.username,
        password: values.password,
      });

      if (res && res.data) {
        loginAction(res.data.accessToken, res.data.user);
        window.location.hash = '#/dashboard';
      } else {
        throw new Error('Respon login tidak valid dari server');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Username atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredential = (u: string, p: string) => {
    onFinish({ username: u, password: p });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Faci<span className="text-sky-400">Link</span></h1>
          <p className="text-slate-400 text-sm mt-1">Campus Facility & Schedule Manager (Web)</p>
        </div>

        <Card className="shadow-2xl rounded-2xl border-slate-700 bg-white/95 backdrop-blur">
          {errorMsg && (
            <Alert type="error" showIcon message={errorMsg} className="mb-4" />
          )}

          <Form layout="vertical" onFinish={onFinish}>
            <Form.Item
              name="username"
              label="Username"
              rules={[{ required: true, message: 'Username wajib diisi' }]}
            >
              <Input prefix={<UserOutlined className="text-slate-400" />} placeholder="admin / user" size="large" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Password wajib diisi' }]}
            >
              <Input.Password prefix={<LockOutlined className="text-slate-400" />} placeholder="••••••••" size="large" />
            </Form.Item>

            <Button type="primary" htmlType="submit" size="large" block loading={loading} className="bg-sky-600 hover:bg-sky-500 font-semibold mt-2">
              Masuk ke Aplikasi
            </Button>
          </Form>

          <div className="mt-6 pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 mb-2 font-medium">Demo Quick-Login:</p>
            <div className="flex gap-2">
              <Button size="small" onClick={() => setDemoCredential('admin', 'admin123')} className="text-xs">
                Login sebagai <Tag color="blue" className="ml-1 mr-0">Admin</Tag>
              </Button>
              <Button size="small" onClick={() => setDemoCredential('user', 'user123')} className="text-xs">
                Login sebagai <Tag color="green" className="ml-1 mr-0">User</Tag>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

