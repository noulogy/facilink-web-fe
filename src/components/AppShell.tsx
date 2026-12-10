import React, { useState } from 'react';
import { Layout, Menu, Tag, Dropdown, Avatar } from 'antd';
import {
  DashboardOutlined,
  CalendarOutlined,
  AppstoreOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  SwapOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';

const { Header, Sider, Content } = Layout;

interface AppShellProps {
  children: React.ReactNode;
  activeKey: string;
  onNavigate: (key: string) => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, activeKey, onNavigate }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const menuItems = [
    { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: 'rooms', icon: <AppstoreOutlined />, label: 'Data Ruangan' },
    { key: 'schedules', icon: <CalendarOutlined />, label: 'Jadwal Kuliah' },
    { key: 'alternatives', icon: <SwapOutlined />, label: 'Cari Alternatif Jadwal' },
    { key: 'inventory', icon: <InboxOutlined />, label: 'Katalog Inventaris' },
    ...(!isAdmin
      ? [{ key: 'my-requests', icon: <CheckCircleOutlined />, label: 'Pengajuan Saya' }]
      : []),
    ...(isAdmin
      ? [{ key: 'approvals', icon: <CheckCircleOutlined className="text-amber-500" />, label: 'Pusat Persetujuan (Admin)' }]
      : []),
  ];

  const userDropdown = {
    items: [
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: 'Keluar',
        onClick: () => {
          logout();
          window.location.hash = '#/login';
        },
      },
    ],
  };

  return (
    <Layout className="min-h-screen">
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed} theme="light" className="border-r border-slate-200">
        <div className="h-16 flex items-center justify-center border-b border-slate-200 px-4">
          <span className="text-xl font-extrabold text-sky-700 tracking-tight">
            {collapsed ? 'FL' : 'FaciLink'}
          </span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[activeKey]}
          items={menuItems}
          onClick={({ key }) => onNavigate(key)}
          className="mt-2"
        />
      </Sider>

      <Layout>
        <Header className="bg-white border-b border-slate-200 px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500">Semester:</span>
            <Tag color="cyan">Ganjil 2026/2027</Tag>
          </div>

          <div className="flex items-center gap-4">
            <Tag color={isAdmin ? 'geekblue' : 'green'}>{isAdmin ? 'ADMIN' : 'USER'}</Tag>
            <Dropdown menu={userDropdown} placement="bottomRight">
              <div className="flex items-center gap-2 cursor-pointer hover:opacity-80">
                <Avatar icon={<UserOutlined />} className="bg-sky-600" />
                <span className="text-sm font-semibold text-slate-700">{user?.fullName || 'Pengguna'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="p-6 bg-slate-50 overflow-y-auto">
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

