import React from 'react';
import {
  Card,
  Form,
  InputNumber,
  Select,
  Switch,
  Button,
  Space,
  Typography,
  Divider,
  Row,
  Col,
  message,
  Tooltip
} from 'antd';
import {
  SettingOutlined,
  SaveOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  ApiOutlined,
  FileTextOutlined,
  ToolOutlined
} from '@ant-design/icons';
import { useAppStore } from '../store/useAppStore';
import type { AppConfig } from '../types';

const { Title, Text } = Typography;
const { Option } = Select;

const SettingsPage: React.FC = () => {
  const { config, updateConfig } = useAppStore();
  const [form] = Form.useForm();

  // 保存设置
  const handleSave = async (values: AppConfig) => {
    try {
      updateConfig(values);
      message.success('设置保存成功');
    } catch (error) {
      message.error('设置保存失败');
    }
  };

  // 重置为默认设置
  const handleReset = () => {
    const defaultConfig: AppConfig = {
      apiTimeout: 30000,
      maxRetries: 3,
      retryDelay: 1000,
      outputFormat: 'csv',
      outputEncoding: 'utf-8',
      defaultSavePath: ''
    };
    
    form.setFieldsValue(defaultConfig);
    updateConfig(defaultConfig);
    message.success('已重置为默认设置');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full mb-4">
          <SettingOutlined className="text-2xl text-white" />
        </div>
        <Title level={2} className="mb-2 text-gradient">
          系统设置
        </Title>
        <Text type="secondary" className="text-lg">
          配置应用程序的各项参数和选项，优化您的使用体验
        </Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={config}
        onFinish={handleSave}
        className="space-y-6"
      >
        <Row gutter={[24, 24]}>
          {/* API配置 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <div className="flex items-center">
                  <ApiOutlined className="mr-2 text-blue-500" />
                  <span>API配置</span>
                </div>
              } 
              className="h-full shadow-soft hover:shadow-lg transition-shadow duration-300"
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Form.Item
                  label={
                    <Space>
                      <span>请求超时时间</span>
                      <Tooltip title="API请求的最大等待时间，超过此时间将视为请求失败">
                        <InfoCircleOutlined className="text-blue-500" />
                      </Tooltip>
                    </Space>
                  }
                  name="apiTimeout"
                  rules={[{ required: true, message: '请输入超时时间' }]}
                >
                  <InputNumber
                    min={5000}
                    max={120000}
                    step={1000}
                    addonAfter="毫秒"
                    style={{ width: '100%' }}
                    placeholder="30000"
                  />
                </Form.Item>

                <Form.Item
                  label={
                    <Space>
                      <span>最大重试次数</span>
                      <Tooltip title="当API请求失败时，系统会自动重试的最大次数">
                        <InfoCircleOutlined className="text-blue-500" />
                      </Tooltip>
                    </Space>
                  }
                  name="maxRetries"
                  rules={[{ required: true, message: '请输入重试次数' }]}
                >
                  <InputNumber
                    min={0}
                    max={10}
                    style={{ width: '100%' }}
                    placeholder="3"
                  />
                </Form.Item>

                <Form.Item
                  label={
                    <Space>
                      <span>重试延迟</span>
                      <Tooltip title="每次重试之间的等待时间">
                        <InfoCircleOutlined className="text-blue-500" />
                      </Tooltip>
                    </Space>
                  }
                  name="retryDelay"
                  rules={[{ required: true, message: '请输入重试延迟' }]}
                >
                  <InputNumber
                    min={100}
                    max={10000}
                    step={100}
                    addonAfter="毫秒"
                    style={{ width: '100%' }}
                    placeholder="1000"
                  />
                </Form.Item>
              </Space>
            </Card>
          </Col>

          {/* 输出配置 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <div className="flex items-center">
                  <FileTextOutlined className="mr-2 text-green-500" />
                  <span>输出配置</span>
                </div>
              } 
              className="h-full shadow-soft hover:shadow-lg transition-shadow duration-300"
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Form.Item
                  label="输出格式"
                  name="outputFormat"
                  rules={[{ required: true, message: '请选择输出格式' }]}
                >
                  <Select placeholder="选择输出格式">
                    <Option value="csv">CSV格式</Option>
                    <Option value="excel">Excel格式</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label={
                    <Space>
                      <span>文件编码</span>
                      <Tooltip title="输出文件的字符编码格式">
                        <InfoCircleOutlined className="text-blue-500" />
                      </Tooltip>
                    </Space>
                  }
                  name="outputEncoding"
                  rules={[{ required: true, message: '请选择文件编码' }]}
                >
                  <Select placeholder="选择文件编码">
                    <Option value="utf-8">UTF-8（推荐）</Option>
                    <Option value="gbk">GBK（中文Windows）</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label={
                    <Space>
                      <span>默认保存路径</span>
                      <Tooltip title="设置默认的文件保存目录">
                        <InfoCircleOutlined className="text-blue-500" />
                      </Tooltip>
                    </Space>
                  }
                  name="defaultSavePath"
                >
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="选择默认保存目录"
                      readOnly
                    />
                    <Button
                      onClick={async () => {
                        try {
                          const path = await window.electronAPI.selectSavePath();
                          if (path) {
                            const dirPath = path.substring(0, path.lastIndexOf('\\') || path.lastIndexOf('/'));
                            form.setFieldValue('defaultSavePath', dirPath);
                          }
                        } catch (error) {
                          message.error('路径选择失败');
                        }
                      }}
                    >
                      浏览
                    </Button>
                  </div>
                </Form.Item>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* 高级选项 */}
        <Card 
          title={
            <div className="flex items-center">
              <ToolOutlined className="mr-2 text-purple-500" />
              <span>高级选项</span>
            </div>
          } 
          className="shadow-soft hover:shadow-lg transition-shadow duration-300"
        >
          <Row gutter={[24, 16]}>
            <Col xs={24} sm={12}>
              <div className="flex items-center justify-between">
                <div>
                  <Text strong>启用详细日志</Text>
                  <br />
                  <Text type="secondary" className="text-sm">
                    记录详细的处理过程信息
                  </Text>
                </div>
                <Switch defaultChecked={false} />
              </div>
            </Col>
            
            <Col xs={24} sm={12}>
              <div className="flex items-center justify-between">
                <div>
                  <Text strong>自动保存配置</Text>
                  <br />
                  <Text type="secondary" className="text-sm">
                    自动保存用户的配置选项
                  </Text>
                </div>
                <Switch defaultChecked={true} />
              </div>
            </Col>

            <Col xs={24} sm={12}>
              <div className="flex items-center justify-between">
                <div>
                  <Text strong>处理完成提醒</Text>
                  <br />
                  <Text type="secondary" className="text-sm">
                    数据处理完成后显示系统通知
                  </Text>
                </div>
                <Switch defaultChecked={true} />
              </div>
            </Col>

            <Col xs={24} sm={12}>
              <div className="flex items-center justify-between">
                <div>
                  <Text strong>错误时暂停</Text>
                  <br />
                  <Text type="secondary" className="text-sm">
                    遇到错误时自动暂停处理
                  </Text>
                </div>
                <Switch defaultChecked={false} />
              </div>
            </Col>
          </Row>
        </Card>

        {/* 操作按钮 */}
        <Card>
          <div className="flex justify-between items-center">
            <Button
              type="default"
              icon={<ReloadOutlined />}
              onClick={handleReset}
              className="px-8 hover:border-blue-500 hover:text-blue-500 transition-all duration-300"
            >
              重置为默认
            </Button>
            
            <Space>
              <Button type="default">
                取消
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                htmlType="submit"
                className="bg-gradient-to-r from-blue-500 to-purple-600 border-none hover:from-blue-600 hover:to-purple-700 transition-all duration-300 px-8"
              >
                保存设置
              </Button>
            </Space>
          </div>
        </Card>
      </Form>

      {/* 关于信息 */}
      <Card 
        title={
          <div className="flex items-center">
            <InfoCircleOutlined className="mr-2 text-orange-500" />
            <span>关于</span>
          </div>
        } 
        className="mt-6 shadow-soft hover:shadow-lg transition-shadow duration-300"
      >
        <Space direction="vertical">
          <Text><strong>应用名称：</strong>NASA气象数据桌面应用</Text>
          <Text><strong>版本：</strong>1.0.0</Text>
          <Text><strong>数据源：</strong>NASA POWER API</Text>
          <Text><strong>技术栈：</strong>Electron + React + TypeScript</Text>
          <Divider />
          <Text type="secondary">
            本应用用于批量获取NASA POWER气象数据，支持多种气象参数的自定义选择和批量处理。
          </Text>
        </Space>
      </Card>
    </div>
  );
};

export default SettingsPage;