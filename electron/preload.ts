import { contextBridge, ipcRenderer } from 'electron';
import type { 
  FileSelection, 
  CoordinateRecord, 
  NASAApiParams, 
  NASAApiResponse,
  ProgressUpdate,
  ErrorInfo,
  ElectronAPI 
} from '../src/types';

// 暴露安全的API给渲染进程
const electronAPI: ElectronAPI = {
  // 文件选择
  selectFile: (): Promise<FileSelection | null> => {
    return ipcRenderer.invoke('select-file');
  },

  // 选择保存路径
  selectSavePath: (): Promise<string | null> => {
    return ipcRenderer.invoke('select-save-path');
  },

  // 读取CSV文件
  readCSV: (filePath: string): Promise<CoordinateRecord[]> => {
    return ipcRenderer.invoke('read-csv', filePath);
  },

  // 保存文件
  saveFile: (data: string, filePath: string): Promise<boolean> => {
    return ipcRenderer.invoke('save-file', data, filePath);
  },

  // 获取NASA数据
  fetchNASAData: (params: NASAApiParams): Promise<NASAApiResponse> => {
    return ipcRenderer.invoke('fetch-nasa-data', params);
  },

  // 批量处理NASA数据
  processNASAData: (records: CoordinateRecord[], parameters: string[], outputPath: string): Promise<void> => {
    return ipcRenderer.invoke('process-nasa-data', records, parameters, outputPath);
  },

  // 监听进度更新
  onProgressUpdate: (callback: (progress: ProgressUpdate) => void): void => {
    ipcRenderer.on('progress-update', (event, progress) => {
      callback(progress);
    });
  },

  // 监听错误信息
  onError: (callback: (error: ErrorInfo) => void): void => {
    ipcRenderer.on('error', (event, error) => {
      callback(error);
    });
  },

  // 移除监听器
  removeAllListeners: (channel: string): void => {
    ipcRenderer.removeAllListeners(channel);
  },

  // 打开外部链接
  openExternal: (url: string): Promise<void> => {
    return ipcRenderer.invoke('open-external', url);
  },

  // 显示消息框
  showMessage: (options: any): Promise<number> => {
    return ipcRenderer.invoke('show-message', options);
  }
};

// 将API暴露给渲染进程
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// 暴露一些有用的信息
contextBridge.exposeInMainWorld('platform', {
  isElectron: true,
  platform: process.platform,
  version: process.versions
});