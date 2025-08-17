import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Layout as AntLayout,
  Menu,
  Button,
  Typography,
  Space,
  Tooltip,
  Badge
} from 'antd';
import {
  HomeOutlined,
  BarChartOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ThunderboltOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useAppStore } from '../store/useAppStore';

const { Header, Sider, Content } = AntLayout;
const { Title, Text } = Typography;

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { progress, currentJob, errors } = useAppStore();

  // 菜单项配置
  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '主界面',
      title: '数据处理主界面'
    },
    {
      key: '/results',
      icon: <BarChartOutlined />,
      label: '处理结果',
      title: '查看处理结果和统计'
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '设置',
      title: '应用配置和参数设置'
    }
  ];

  // 处理菜单点击
  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  // 获取当前页面标题
  const getCurrentPageTitle = () => {
    const currentItem = menuItems.find(item => item.key === location.pathname);
    return currentItem?.label || 'NASA气象数据工具';
  };

  // 获取处理状态
  const getProcessingStatus = () => {
    if (currentJob) {
      return {
        status: 'processing',
        text: `处理中 ${progress.current}/${progress.total}`,
        color: '#1890ff'
      };
    }
    if (errors.length > 0) {
      return {
        status: 'error',
        text: `${errors.length} 个错误`,
        color: '#ff4d4f'
      };
    }
    return {
      status: 'idle',
      text: '就绪',
      color: '#52c41a'
    };
  };

  const processingStatus = getProcessingStatus();

  return (
    <AntLayout className="min-h-screen">
      {/* 侧边栏 */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={240}
        className="bg-white shadow-lg"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        {/* Logo区域 */}
        <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <ThunderboltOutlined className="text-white text-sm" />
            </div>
            {!collapsed && (
              <div>
                <Title level={5} className="m-0 text-gradient">
                  NASA气象工具
                </Title>
                <Text type="secondary" className="text-xs">
                  数据获取与分析
                </Text>
              </div>
            )}
          </div>
        </div>

        {/* 状态指示器 */}
        {!collapsed && (
          <div className="p-4 border-b bg-gradient-to-r from-gray-50 to-blue-50">
            <div className="space-y-3">
              {currentJob && (
                <div className="bg-white rounded-lg p-3 shadow-soft">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">处理进度</span>
                    <span className="text-sm font-semibold text-blue-600">{progress.current}/{progress.total}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(progress.current / progress.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
              {errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-red-700">{errors.length} 个错误需要处理</span>
                  </div>
                </div>
              )}
              {!currentJob && errors.length === 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-green-700">系统就绪</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 导航菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={handleMenuClick}
          className="border-none"
          items={menuItems.map(item => ({
            key: item.key,
            icon: (
              <Tooltip title={collapsed ? item.title : ''} placement="right">
                {item.icon}
              </Tooltip>
            ),
            label: item.label
          }))}
        />

        {/* 底部信息 */}
        {!collapsed && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <InfoCircleOutlined className="text-blue-500" />
                <Text strong className="text-xs">
                  关于应用
                </Text>
              </div>
              <Text type="secondary" className="text-xs block mb-1">
                版本: 1.0.0
              </Text>
              <Text type="secondary" className="text-xs block">
                基于 NASA POWER API
              </Text>
            </div>
          </div>
        )}
      </Sider>

      {/* 主布局 */}
      <AntLayout style={{ marginLeft: collapsed ? 80 : 240 }}>
        {/* 顶部导航栏 */}
        <Header className="bg-white shadow-sm px-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="text-lg"
            />
            <div>
              <Title level={4} className="m-0">
                {getCurrentPageTitle()}
              </Title>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* 处理进度指示 */}
            {currentJob && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <Text type="secondary" className="text-sm">
                  正在处理: {progress.current}/{progress.total}
                </Text>
              </div>
            )}

            {/* 错误指示 */}
            {errors.length > 0 && (
              <Tooltip title={`${errors.length} 个处理错误`}>
                <Badge count={errors.length} size="small">
                  <Button
                    type="text"
                    danger
                    size="small"
                    onClick={() => navigate('/results')}
                  >
                    错误
                  </Button>
                </Badge>
              </Tooltip>
            )}
          </div>
        </Header>

        {/* 主内容区域 */}
        <Content className="bg-gray-50 overflow-auto">
          <div className="min-h-full">
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;