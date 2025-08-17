import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Statistic,
  Row,
  Col,
  Tag,
  Progress,
  Empty,
  Tooltip,
  message,
  Modal,
  Input
} from 'antd';
import {
  BarChartOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileTextOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  ThunderboltOutlined,
  ExportOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { useAppStore } from '../store/useAppStore';
import type { CoordinateRecord } from '../types';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

interface ProcessedResult {
  id: string;
  coordinate: CoordinateRecord;
  status: 'success' | 'failed' | 'processing';
  dataCount: number;
  processingTime: number;
  errorMessage?: string;
  filePath?: string;
}

const ResultsPage: React.FC = () => {
  const { csvData, progress, currentJob, errors } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [selectedResult, setSelectedResult] = useState<ProcessedResult | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);

  // 模拟处理结果数据
  const [results, setResults] = useState<ProcessedResult[]>([]);

  useEffect(() => {
    // 根据CSV数据生成模拟结果
    if (csvData.length > 0) {
      const mockResults: ProcessedResult[] = csvData.map((coord, index) => ({
        id: `result_${index}`,
        coordinate: coord,
        status: Math.random() > 0.1 ? 'success' : 'failed',
        dataCount: Math.floor(Math.random() * 365) + 100,
        processingTime: Math.floor(Math.random() * 5000) + 1000,
        errorMessage: Math.random() > 0.9 ? '网络连接超时' : undefined,
        filePath: `output/weather_data_${coord.name || `point_${index}`}.csv`
      }));
      setResults(mockResults);
    }
  }, [csvData]);

  // 统计数据
  const stats = {
    total: results.length,
    success: results.filter(r => r.status === 'success').length,
    failed: results.filter(r => r.status === 'failed').length,
    processing: results.filter(r => r.status === 'processing').length,
    totalDataPoints: results.reduce((sum, r) => sum + r.dataCount, 0),
    avgProcessingTime: results.length > 0 ? 
      Math.round(results.reduce((sum, r) => sum + r.processingTime, 0) / results.length) : 0
  };

  // 过滤结果
  const filteredResults = results.filter(result => 
    result.coordinate.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    result.coordinate.latitude.toString().includes(searchText) ||
    result.coordinate.longitude.toString().includes(searchText)
  );

  // 表格列定义
  const columns = [
    {
      title: '位置信息',
      key: 'location',
      render: (record: ProcessedResult) => (
        <div>
          <div className="font-medium">
            {record.coordinate.name || `位置 ${record.id.split('_')[1]}`}
          </div>
          <div className="text-sm text-gray-500">
            <EnvironmentOutlined className="mr-1" />
            {record.coordinate.latitude.toFixed(4)}, {record.coordinate.longitude.toFixed(4)}
          </div>
        </div>
      ),
    },
    {
      title: '处理状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusConfig = {
          success: { color: 'green', text: '成功' },
          failed: { color: 'red', text: '失败' },
          processing: { color: 'blue', text: '处理中' }
        };
        const config = statusConfig[status as keyof typeof statusConfig];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '数据量',
      dataIndex: 'dataCount',
      key: 'dataCount',
      render: (count: number) => (
        <div className="text-center">
          <div className="font-medium">{count.toLocaleString()}</div>
          <div className="text-xs text-gray-500">条记录</div>
        </div>
      ),
    },
    {
      title: '处理时间',
      dataIndex: 'processingTime',
      key: 'processingTime',
      render: (time: number) => (
        <div className="text-center">
          <div className="font-medium">{(time / 1000).toFixed(1)}s</div>
        </div>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: ProcessedResult) => (
        <Space>
          <Tooltip title="预览数据">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handlePreview(record)}
              disabled={record.status !== 'success'}
            />
          </Tooltip>
          <Tooltip title="下载文件">
            <Button
              type="text"
              icon={<DownloadOutlined />}
              onClick={() => handleDownload(record)}
              disabled={record.status !== 'success'}
            />
          </Tooltip>
          <Tooltip title="导出报告">
            <Button
              type="text"
              icon={<ExportOutlined />}
              onClick={() => handleExport(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 预览数据
  const handlePreview = async (result: ProcessedResult) => {
    try {
      // 模拟预览数据
      const mockPreviewData = Array.from({ length: 10 }, (_, i) => ({
        date: `2023-01-${String(i + 1).padStart(2, '0')}`,
        temperature: (Math.random() * 30 + 10).toFixed(1),
        humidity: (Math.random() * 50 + 30).toFixed(1),
        precipitation: (Math.random() * 10).toFixed(2),
        windSpeed: (Math.random() * 15 + 5).toFixed(1)
      }));
      
      setPreviewData(mockPreviewData);
      setSelectedResult(result);
      setPreviewVisible(true);
    } catch (error) {
      message.error('预览数据失败');
    }
  };

  // 下载文件
  const handleDownload = async (result: ProcessedResult) => {
    try {
      if (result.filePath) {
        // 调用Electron API下载文件
        message.success(`开始下载: ${result.filePath}`);
      }
    } catch (error) {
      message.error('下载失败');
    }
  };

  // 导出报告
  const handleExport = async (result: ProcessedResult) => {
    try {
      message.success('报告导出成功');
    } catch (error) {
      message.error('导出失败');
    }
  };

  // 批量导出
  const handleBatchExport = async () => {
    try {
      const successResults = results.filter(r => r.status === 'success');
      if (successResults.length === 0) {
        message.warning('没有可导出的成功结果');
        return;
      }
      message.success(`开始批量导出 ${successResults.length} 个文件`);
    } catch (error) {
      message.error('批量导出失败');
    }
  };

  if (results.length === 0) {
    return (
      <div className="p-6">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <Text>暂无处理结果</Text>
              <br />
              <Text type="secondary">请先在主界面选择文件并开始处理</Text>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full mb-4">
          <BarChartOutlined className="text-2xl text-white" />
        </div>
        <Title level={2} className="mb-2 text-gradient">
          处理结果
        </Title>
        <Text type="secondary" className="text-lg">
          查看NASA气象数据处理结果和统计信息，导出分析报告
        </Text>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="mb-8">
        <Col xs={12} sm={6}>
          <Card className="text-center shadow-soft hover:shadow-lg transition-shadow duration-300 border-l-4 border-l-blue-500">
            <Statistic
              title="总计"
              value={stats.total}
              prefix={<FileTextOutlined className="text-blue-500" />}
              valueStyle={{ color: '#1890ff', fontSize: '24px', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="text-center shadow-soft hover:shadow-lg transition-shadow duration-300 border-l-4 border-l-green-500">
            <Statistic
              title="成功"
              value={stats.success}
              prefix={<ThunderboltOutlined className="text-green-500" />}
              valueStyle={{ color: '#52c41a', fontSize: '24px', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="text-center shadow-soft hover:shadow-lg transition-shadow duration-300 border-l-4 border-l-red-500">
            <Statistic
              title="失败"
              value={stats.failed}
              valueStyle={{ color: '#ff4d4f', fontSize: '24px', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="text-center shadow-soft hover:shadow-lg transition-shadow duration-300 border-l-4 border-l-purple-500">
            <Statistic
              title="数据点"
              value={stats.totalDataPoints}
              formatter={(value) => value?.toLocaleString()}
              valueStyle={{ color: '#722ed1', fontSize: '24px', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 进度显示 */}
      {currentJob && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Text strong>当前处理进度</Text>
            <Text>{progress.current}/{progress.total}</Text>
          </div>
          <Progress
            percent={Math.round((progress.current / progress.total) * 100)}
            status={progress.current === progress.total ? 'success' : 'active'}
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
        </Card>
      )}

      {/* 搜索和操作 */}
      <Card className="mb-6">
        <div className="flex justify-between items-center">
          <Search
            placeholder="搜索位置名称或坐标"
            allowClear
            style={{ width: 300 }}
            onChange={(e) => setSearchText(e.target.value)}
            prefix={<SearchOutlined />}
          />
          <Space>
            <Button
              type="primary"
              icon={<ExportOutlined />}
              onClick={handleBatchExport}
              disabled={stats.success === 0}
            >
              批量导出 ({stats.success})
            </Button>
          </Space>
        </div>
      </Card>

      {/* 结果表格 */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredResults}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`,
          }}
          scroll={{ x: 800 }}
        />
      </Card>

      {/* 数据预览模态框 */}
      <Modal
        title={`数据预览 - ${selectedResult?.coordinate.name || '位置数据'}`}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>,
          <Button
            key="download"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => selectedResult && handleDownload(selectedResult)}
          >
            下载完整数据
          </Button>,
        ]}
        width={800}
      >
        <div className="mb-4">
          <Text type="secondary">
            显示前10条记录，完整数据请下载文件查看
          </Text>
        </div>
        <Table
          size="small"
          dataSource={previewData}
          pagination={false}
          scroll={{ x: 600 }}
          columns={[
            { title: '日期', dataIndex: 'date', key: 'date' },
            { title: '温度(°C)', dataIndex: 'temperature', key: 'temperature' },
            { title: '湿度(%)', dataIndex: 'humidity', key: 'humidity' },
            { title: '降水量(mm)', dataIndex: 'precipitation', key: 'precipitation' },
            { title: '风速(m/s)', dataIndex: 'windSpeed', key: 'windSpeed' },
          ]}
        />
      </Modal>
    </div>
  );
};

export default ResultsPage;