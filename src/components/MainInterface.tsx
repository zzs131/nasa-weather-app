import React, { useEffect, useState } from 'react';
import { 
  Card, 
  Button, 
  Upload, 
  Table, 
  Checkbox, 
  Progress, 
  Alert, 
  Space, 
  Typography, 
  Divider,
  Row,
  Col,
  Tag,
  Tooltip,
  message
} from 'antd';
import { 
  UploadOutlined, 
  FolderOpenOutlined, 
  PlayCircleOutlined, 
  PauseCircleOutlined, 
  StopOutlined,
  SettingOutlined,
  InfoCircleOutlined,
  ThunderboltOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { useAppStore } from '../store/useAppStore';
import type { CoordinateRecord, WeatherParameter } from '../types';

const { Title, Text, Paragraph } = Typography;

const MainInterface: React.FC = () => {
  const {
    selectedFile,
    csvData,
    outputPath,
    weatherParameters,
    currentJob,
    isProcessing,
    progress,
    errors,
    setSelectedFile,
    setCsvData,
    setOutputPath,
    toggleParameter,
    getSelectedParameters,
    startProcessing,
    updateProgress,
    addError,
    clearErrors,
    completeProcessing,
    pauseProcessing,
    stopProcessing
  } = useAppStore();

  const [previewData, setPreviewData] = useState<CoordinateRecord[]>([]);

  // 监听Electron事件
  useEffect(() => {
    if (window.electronAPI) {
      // 监听进度更新
      window.electronAPI.onProgressUpdate((progressData) => {
        updateProgress(progressData);
      });

      // 监听错误
      window.electronAPI.onError((error) => {
        addError(error);
        message.error(error.message);
      });
    }

    return () => {
      if (window.electronAPI) {
        window.electronAPI.removeAllListeners('progress-update');
        window.electronAPI.removeAllListeners('error');
      }
    };
  }, [updateProgress, addError]);

  // 文件选择处理
  const handleFileSelect = async () => {
    try {
      const fileSelection = await window.electronAPI.selectFile();
      if (fileSelection) {
        setSelectedFile(fileSelection);
        setPreviewData(fileSelection.preview);
        message.success(`文件选择成功：${fileSelection.fileName}`);
        
        // 读取完整CSV数据
        const fullData = await window.electronAPI.readCSV(fileSelection.filePath);
        setCsvData(fullData);
      }
    } catch (error) {
      message.error('文件选择失败：' + (error instanceof Error ? error.message : '未知错误'));
    }
  };

  // 保存路径选择
  const handleSavePathSelect = async () => {
    try {
      const savePath = await window.electronAPI.selectSavePath();
      if (savePath) {
        setOutputPath(savePath);
        message.success('保存路径设置成功');
      }
    } catch (error) {
      message.error('保存路径选择失败：' + (error instanceof Error ? error.message : '未知错误'));
    }
  };

  // 开始处理
  const handleStartProcessing = async () => {
    if (!selectedFile || !outputPath || csvData.length === 0) {
      message.warning('请先选择源文件和保存路径');
      return;
    }

    const selectedParams = getSelectedParameters();
    if (selectedParams.length === 0) {
      message.warning('请至少选择一个气象参数');
      return;
    }

    try {
      clearErrors();
      
      startProcessing({
        status: 'running',
        progress: 0,
        totalRecords: csvData.length,
        processedRecords: 0,
        successCount: 0,
        errorCount: 0,
        inputFilePath: selectedFile.filePath,
        outputFilePath: outputPath,
        selectedParameters: selectedParams
      });

      // 调用Electron主进程处理数据
      await window.electronAPI.processNASAData(csvData, selectedParams, outputPath);
      
      completeProcessing();
      message.success('数据处理完成！');
    } catch (error) {
      stopProcessing();
      message.error('处理失败：' + (error instanceof Error ? error.message : '未知错误'));
    }
  };

  // 暂停处理
  const handlePauseProcessing = () => {
    pauseProcessing();
    message.info('处理已暂停');
  };

  // 停止处理
  const handleStopProcessing = () => {
    stopProcessing();
    message.info('处理已停止');
  };

  // 参数表格列定义
  const parameterColumns = [
    {
      title: '选择',
      dataIndex: 'selected',
      key: 'selected',
      width: 60,
      render: (selected: boolean, record: WeatherParameter) => (
        <Checkbox 
          checked={selected} 
          onChange={() => toggleParameter(record.key)}
          disabled={isProcessing}
        />
      )
    },
    {
      title: '参数名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: WeatherParameter) => (
        <Space>
          <Text strong>{name}</Text>
          <Tag color="blue">{record.key}</Tag>
        </Space>
      )
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 100
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => (
        <Tooltip title={description}>
          <Text ellipsis style={{ maxWidth: 200 }}>{description}</Text>
        </Tooltip>
      )
    }
  ];

  // 预览数据表格列
  const previewColumns = [
    { title: '纬度', dataIndex: 'latitude', key: 'latitude', width: 100 },
    { title: '经度', dataIndex: 'longitude', key: 'longitude', width: 100 },
    { title: '年份', dataIndex: 'year', key: 'year', width: 80 },
    { title: '月份', dataIndex: 'month', key: 'month', width: 80 },
    { title: '月份简写', dataIndex: 'monthAbbr', key: 'monthAbbr', width: 100 }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
          <ThunderboltOutlined className="text-2xl text-white" />
        </div>
        <Title level={2} className="mb-2 text-gradient">
          NASA气象数据获取工具
        </Title>
        <Text type="secondary" className="text-lg">
          批量获取和处理NASA POWER气象数据，支持多种气象参数和自定义时间范围
        </Text>
      </div>

      {/* 错误提示 */}
      {errors.length > 0 && (
        <Alert
          type="error"
          message="处理过程中出现错误"
          description={
            <ul>
              {errors.map((error, index) => (
                <li key={index}>{error.message}</li>
              ))}
            </ul>
          }
          closable
          onClose={clearErrors}
          className="mb-4"
        />
      )}

      <Row gutter={[24, 24]}>
        {/* 文件选择区域 */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="flex items-center">
                <FileTextOutlined className="mr-2 text-blue-500" />
                <span>文件选择</span>
              </div>
            } 
            className="h-full shadow-soft hover:shadow-lg transition-shadow duration-300"
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button 
                type="primary" 
                icon={<UploadOutlined />}
                onClick={handleFileSelect}
                disabled={isProcessing}
                size="large"
              >
                选择CSV文件
              </Button>
              
              {selectedFile && (
                <div className="bg-gray-50 p-4 rounded">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong>文件信息：</Text>
                    <Text>文件名：{selectedFile.fileName}</Text>
                    <Text>文件大小：{(selectedFile.fileSize / 1024).toFixed(2)} KB</Text>
                    <Text>记录数量：{selectedFile.recordCount} 条</Text>
                    <Text>列名：{selectedFile.columns.join(', ')}</Text>
                  </Space>
                </div>
              )}

              {previewData.length > 0 && (
                <div>
                  <Divider orientation="left">数据预览</Divider>
                  <Table
                    columns={previewColumns}
                    dataSource={previewData}
                    pagination={false}
                    size="small"
                    scroll={{ x: 500 }}
                    rowKey={(record, index) => index?.toString() || '0'}
                  />
                </div>
              )}
            </Space>
          </Card>
        </Col>

        {/* 参数配置区域 */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="flex items-center">
                <SettingOutlined className="mr-2 text-green-500" />
                <span>参数配置</span>
              </div>
            } 
            className="h-full shadow-soft hover:shadow-lg transition-shadow duration-300"
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div className="flex justify-between items-center">
                <Text type="secondary">
                  选择需要获取的气象参数（已选择 {weatherParameters.filter(p => p.selected).length} 个）
                </Text>
                <Tooltip title="参数说明">
                  <InfoCircleOutlined className="text-blue-500" />
                </Tooltip>
              </div>
              
              <Table
                columns={parameterColumns}
                dataSource={weatherParameters}
                pagination={false}
                size="small"
                rowKey="key"
              />
            </Space>
          </Card>
        </Col>

        {/* 操作控制区域 */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="flex items-center">
                <PlayCircleOutlined className="mr-2 text-purple-500" />
                <span>操作控制</span>
              </div>
            } 
            className="h-full shadow-soft hover:shadow-lg transition-shadow duration-300"
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button 
                icon={<FolderOpenOutlined />}
                onClick={handleSavePathSelect}
                disabled={isProcessing}
                block
              >
                选择保存位置
              </Button>
              
              {outputPath && (
                <div className="bg-gray-50 p-3 rounded">
                  <Text type="secondary">保存路径：</Text>
                  <br />
                  <Text code>{outputPath}</Text>
                </div>
              )}
              
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={handleStartProcessing}
                disabled={!selectedFile || !outputPath || getSelectedParameters().length === 0 || !!currentJob}
                loading={!!currentJob}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 border-none hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
              >
                {currentJob ? '处理中...' : '开始处理'}
              </Button>
            </Space>
          </Card>

          {/* 进度显示 */}
          {(progress || currentJob) && (
            <Card title="处理进度">
              <Space direction="vertical" style={{ width: '100%' }}>
                {progress && (
                  <>
                    <Progress 
                      percent={progress.percentage} 
                      status={isProcessing ? 'active' : 'success'}
                      strokeColor={{
                        '0%': '#108ee9',
                        '100%': '#87d068',
                      }}
                    />
                    <Text type="secondary">
                      {progress.current} / {progress.total} ({progress.percentage}%)
                    </Text>
                    {progress.message && (
                      <Text type="secondary">{progress.message}</Text>
                    )}
                  </>
                )}
                
                {currentJob && (
                  <div className="bg-gray-50 p-3 rounded">
                    <Space direction="vertical" size="small">
                      <Text><strong>状态：</strong>
                        <Tag color={
                          currentJob.status === 'running' ? 'processing' :
                          currentJob.status === 'completed' ? 'success' :
                          currentJob.status === 'error' ? 'error' : 'default'
                        }>
                          {currentJob.status === 'running' ? '运行中' :
                           currentJob.status === 'completed' ? '已完成' :
                           currentJob.status === 'error' ? '错误' :
                           currentJob.status === 'paused' ? '已暂停' : '等待中'}
                        </Tag>
                      </Text>
                      <Text><strong>成功：</strong>{currentJob.successCount} 条</Text>
                      <Text><strong>失败：</strong>{currentJob.errorCount} 条</Text>
                      {currentJob.startTime && (
                        <Text><strong>开始时间：</strong>{currentJob.startTime.toLocaleString()}</Text>
                      )}
                    </Space>
                  </div>
                )}
              </Space>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default MainInterface;