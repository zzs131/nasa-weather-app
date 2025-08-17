// NASA气象数据桌面应用 - TypeScript类型定义

// 坐标记录接口
export interface CoordinateRecord {
  latitude: number;
  longitude: number;
  year: number;
  month: number;
  monthAbbr: string;
  [key: string]: any; // 用于存储气象数据
}

// 气象参数配置
export interface WeatherParameter {
  key: string;
  name: string;
  unit: string;
  description: string;
  selected: boolean;
}

// 处理任务状态
export interface ProcessingJob {
  id: string;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'error';
  progress: number;
  totalRecords: number;
  processedRecords: number;
  successCount: number;
  errorCount: number;
  startTime?: Date;
  endTime?: Date;
  inputFilePath: string;
  outputFilePath: string;
  selectedParameters: string[];
}

// 应用配置
export interface AppConfig {
  apiTimeout: number;
  maxRetries: number;
  retryDelay: number;
  outputFormat: 'csv' | 'excel';
  outputEncoding: 'utf-8' | 'gbk';
  defaultSavePath: string;
}

// API响应数据
export interface NASAApiResponse {
  status: number;
  data: string; // CSV格式的原始数据
}

// 文件选择结果
export interface FileSelection {
  filePath: string;
  fileName: string;
  fileSize: number;
  recordCount: number;
  columns: string[];
  preview: CoordinateRecord[];
}

// 应用状态存储
export interface AppState {
  recentFiles: string[];
  lastSavePath: string;
  userConfig: AppConfig;
  processingHistory: ProcessingJob[];
}

// NASA API请求参数
export interface NASAApiParams {
  latitude: number;
  longitude: number;
  start: number;
  end: number;
  community: string;
  parameters: string;
  format: string;
  header: string;
}

// 进度更新事件
export interface ProgressUpdate {
  current: number;
  total: number;
  percentage: number;
  currentRecord?: CoordinateRecord;
  message?: string;
}

// 错误信息
export interface ErrorInfo {
  code: string;
  message: string;
  details?: any;
}

// Electron IPC事件类型
export interface ElectronAPI {
  selectFile: () => Promise<FileSelection | null>;
  selectSavePath: () => Promise<string | null>;
  readCSV: (filePath: string) => Promise<CoordinateRecord[]>;
  saveFile: (data: string, filePath: string) => Promise<boolean>;
  fetchNASAData: (params: NASAApiParams) => Promise<NASAApiResponse>;
  processNASAData: (records: CoordinateRecord[], parameters: string[], outputPath: string) => Promise<void>;
  onProgressUpdate: (callback: (progress: ProgressUpdate) => void) => void;
  onError: (callback: (error: ErrorInfo) => void) => void;
  removeAllListeners: (channel: string) => void;
  openExternal: (url: string) => Promise<void>;
  showMessage: (options: any) => Promise<number>;
}

// 扩展Window接口
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};