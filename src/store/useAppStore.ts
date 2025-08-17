import { create } from 'zustand';
import type { 
  CoordinateRecord, 
  WeatherParameter, 
  ProcessingJob, 
  AppConfig, 
  FileSelection,
  ProgressUpdate,
  ErrorInfo 
} from '../types';

// 默认气象参数配置
const DEFAULT_PARAMETERS: WeatherParameter[] = [
  { key: 'T2M', name: '2米气温', unit: '°C', description: '地面以上2米处的气温', selected: true },
  { key: 'T2M_MAX', name: '最高气温', unit: '°C', description: '日最高气温', selected: true },
  { key: 'T2M_MIN', name: '最低气温', unit: '°C', description: '日最低气温', selected: true },
  { key: 'RH2M', name: '相对湿度', unit: '%', description: '地面以上2米处的相对湿度', selected: true },
  { key: 'PRECTOTCORR', name: '降水量', unit: 'mm/day', description: '日降水量', selected: true },
  { key: 'WS2M', name: '风速', unit: 'm/s', description: '地面以上2米处的风速', selected: false },
  { key: 'WD2M', name: '风向', unit: '度', description: '地面以上2米处的风向', selected: false },
  { key: 'PS', name: '地面气压', unit: 'kPa', description: '地面气压', selected: false },
  { key: 'ALLSKY_SFC_SW_DWN', name: '太阳辐射', unit: 'kWh/m²/day', description: '全天空地面太阳辐射', selected: false }
];

// 默认应用配置
const DEFAULT_CONFIG: AppConfig = {
  apiTimeout: 30000,
  maxRetries: 3,
  retryDelay: 1000,
  outputFormat: 'csv',
  outputEncoding: 'utf-8',
  defaultSavePath: ''
};

interface AppState {
  // 文件相关
  selectedFile: FileSelection | null;
  csvData: CoordinateRecord[];
  outputPath: string;
  
  // 参数配置
  weatherParameters: WeatherParameter[];
  
  // 处理状态
  currentJob: ProcessingJob | null;
  processingHistory: ProcessingJob[];
  isProcessing: boolean;
  
  // 进度和错误
  progress: ProgressUpdate | null;
  errors: ErrorInfo[];
  
  // 应用配置
  config: AppConfig;
  
  // UI状态
  activeTab: string;
  sidebarCollapsed: boolean;
  
  // Actions
  setSelectedFile: (file: FileSelection | null) => void;
  setCsvData: (data: CoordinateRecord[]) => void;
  setOutputPath: (path: string) => void;
  
  updateWeatherParameter: (key: string, updates: Partial<WeatherParameter>) => void;
  toggleParameter: (key: string) => void;
  getSelectedParameters: () => string[];
  
  startProcessing: (job: Omit<ProcessingJob, 'id' | 'startTime'>) => void;
  updateProgress: (progress: ProgressUpdate) => void;
  addError: (error: ErrorInfo) => void;
  clearErrors: () => void;
  completeProcessing: () => void;
  pauseProcessing: () => void;
  resumeProcessing: () => void;
  stopProcessing: () => void;
  
  updateConfig: (updates: Partial<AppConfig>) => void;
  
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
  
  reset: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // 初始状态
  selectedFile: null,
  csvData: [],
  outputPath: '',
  weatherParameters: DEFAULT_PARAMETERS,
  currentJob: null,
  processingHistory: [],
  isProcessing: false,
  progress: null,
  errors: [],
  config: DEFAULT_CONFIG,
  activeTab: 'main',
  sidebarCollapsed: false,

  // 文件操作
  setSelectedFile: (file) => set({ selectedFile: file }),
  
  setCsvData: (data) => set({ csvData: data }),
  
  setOutputPath: (path) => set({ outputPath: path }),

  // 参数配置
  updateWeatherParameter: (key, updates) => set((state) => ({
    weatherParameters: state.weatherParameters.map(param => 
      param.key === key ? { ...param, ...updates } : param
    )
  })),

  toggleParameter: (key) => set((state) => ({
    weatherParameters: state.weatherParameters.map(param => 
      param.key === key ? { ...param, selected: !param.selected } : param
    )
  })),

  getSelectedParameters: () => {
    const state = get();
    return state.weatherParameters
      .filter(param => param.selected)
      .map(param => param.key);
  },

  // 处理控制
  startProcessing: (jobData) => {
    const job: ProcessingJob = {
      ...jobData,
      id: Date.now().toString(),
      startTime: new Date(),
      status: 'running'
    };
    
    set((state) => ({
      currentJob: job,
      isProcessing: true,
      progress: null,
      errors: [],
      processingHistory: [job, ...state.processingHistory]
    }));
  },

  updateProgress: (progress) => set({ progress }),

  addError: (error) => set((state) => ({
    errors: [...state.errors, error]
  })),

  clearErrors: () => set({ errors: [] }),

  completeProcessing: () => set((state) => {
    const updatedJob = state.currentJob ? {
      ...state.currentJob,
      status: 'completed' as const,
      endTime: new Date()
    } : null;

    return {
      currentJob: updatedJob,
      isProcessing: false,
      processingHistory: updatedJob 
        ? state.processingHistory.map(job => 
            job.id === updatedJob.id ? updatedJob : job
          )
        : state.processingHistory
    };
  }),

  pauseProcessing: () => set((state) => {
    const updatedJob = state.currentJob ? {
      ...state.currentJob,
      status: 'paused' as const
    } : null;

    return {
      currentJob: updatedJob,
      isProcessing: false
    };
  }),

  resumeProcessing: () => set((state) => {
    const updatedJob = state.currentJob ? {
      ...state.currentJob,
      status: 'running' as const
    } : null;

    return {
      currentJob: updatedJob,
      isProcessing: true
    };
  }),

  stopProcessing: () => set((state) => {
    const updatedJob = state.currentJob ? {
      ...state.currentJob,
      status: 'error' as const,
      endTime: new Date()
    } : null;

    return {
      currentJob: updatedJob,
      isProcessing: false,
      processingHistory: updatedJob 
        ? state.processingHistory.map(job => 
            job.id === updatedJob.id ? updatedJob : job
          )
        : state.processingHistory
    };
  }),

  // 配置管理
  updateConfig: (updates) => set((state) => ({
    config: { ...state.config, ...updates }
  })),

  // UI状态
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  toggleSidebar: () => set((state) => ({ 
    sidebarCollapsed: !state.sidebarCollapsed 
  })),

  // 重置
  reset: () => set({
    selectedFile: null,
    csvData: [],
    outputPath: '',
    currentJob: null,
    isProcessing: false,
    progress: null,
    errors: [],
    activeTab: 'main'
  })
}));

// 选择器函数
export const useSelectedFile = () => useAppStore(state => state.selectedFile);
export const useCsvData = () => useAppStore(state => state.csvData);
export const useWeatherParameters = () => useAppStore(state => state.weatherParameters);
export const useProcessingState = () => useAppStore(state => ({
  currentJob: state.currentJob,
  isProcessing: state.isProcessing,
  progress: state.progress
}));
export const useErrors = () => useAppStore(state => state.errors);
export const useConfig = () => useAppStore(state => state.config);