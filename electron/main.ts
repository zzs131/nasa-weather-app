import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import { join } from 'path';
import { readFile, writeFile } from 'fs/promises';
import axios from 'axios';
import * as Papa from 'papaparse';
import type { 
  CoordinateRecord, 
  FileSelection, 
  NASAApiParams, 
  NASAApiResponse,
  ProgressUpdate,
  ErrorInfo 
} from '../src/types';

const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js'),
      webSecurity: !isDev
    },
    titleBarStyle: 'default',
    show: false,
    icon: join(__dirname, '../public/favicon.svg')
  });

  // 加载应用
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null as any;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC处理程序

// 文件选择
ipcMain.handle('select-file', async (): Promise<FileSelection | null> => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择CSV文件',
      filters: [
        { name: 'CSV文件', extensions: ['csv'] },
        { name: '所有文件', extensions: ['*'] }
      ],
      properties: ['openFile']
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const filePath = result.filePaths[0];
    const fileName = filePath.split(/[\\/]/).pop() || '';
    
    // 读取文件获取基本信息
    const fileContent = await readFile(filePath, 'utf-8');
    const parseResult = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      preview: 5 // 只预览前5行
    });

    const stats = await import('fs').then(fs => fs.promises.stat(filePath));
    
    return {
      filePath,
      fileName,
      fileSize: stats.size,
      recordCount: parseResult.data.length,
      columns: parseResult.meta.fields || [],
      preview: parseResult.data as CoordinateRecord[]
    };
  } catch (error) {
    console.error('文件选择错误:', error);
    return null;
  }
});

// 保存路径选择
ipcMain.handle('select-save-path', async (): Promise<string | null> => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: '选择保存位置',
      defaultPath: 'nasa_weather_data.csv',
      filters: [
        { name: 'CSV文件', extensions: ['csv'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    });

    return result.canceled ? null : result.filePath || null;
  } catch (error) {
    console.error('保存路径选择错误:', error);
    return null;
  }
});

// 读取CSV文件
ipcMain.handle('read-csv', async (event, filePath: string): Promise<CoordinateRecord[]> => {
  try {
    const fileContent = await readFile(filePath, 'utf-8');
    const parseResult = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      transform: (value, field) => {
        // 尝试转换数字字段
        if (field === 'latitude' || field === 'longitude' || field === 'year' || field === 'month') {
          const num = parseFloat(value);
          return isNaN(num) ? value : num;
        }
        return value;
      }
    });

    if (parseResult.errors.length > 0) {
      throw new Error(`CSV解析错误: ${parseResult.errors[0].message}`);
    }

    return parseResult.data as CoordinateRecord[];
  } catch (error) {
    console.error('CSV读取错误:', error);
    throw error;
  }
});

// 保存文件
ipcMain.handle('save-file', async (event, data: string, filePath: string): Promise<boolean> => {
  try {
    await writeFile(filePath, data, 'utf-8');
    return true;
  } catch (error) {
    console.error('文件保存错误:', error);
    return false;
  }
});

// NASA API调用
ipcMain.handle('fetch-nasa-data', async (event, params: NASAApiParams): Promise<NASAApiResponse> => {
  try {
    const url = 'https://power.larc.nasa.gov/api/temporal/daily/point';
    
    const response = await axios.get(url, {
      params: {
        latitude: params.latitude,
        longitude: params.longitude,
        start: params.start,
        end: params.end,
        community: params.community,
        parameters: params.parameters,
        format: params.format,
        header: params.header
      },
      timeout: 30000 // 30秒超时
    });

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    console.error('NASA API调用错误:', error);
    
    if (axios.isAxiosError(error)) {
      throw new Error(`API请求失败: ${error.response?.status || 'Network Error'} - ${error.message}`);
    }
    
    throw error;
  }
});

// 批量处理NASA数据
ipcMain.handle('process-nasa-data', async (
  event, 
  records: CoordinateRecord[], 
  parameters: string[], 
  outputPath: string
): Promise<void> => {
  const total = records.length;
  let processed = 0;
  let successCount = 0;
  let errorCount = 0;
  const results: any[] = [];

  for (const record of records) {
    try {
      // 发送进度更新
      const progress: ProgressUpdate = {
        current: processed + 1,
        total,
        percentage: Math.round(((processed + 1) / total) * 100),
        currentRecord: record,
        message: `正在处理第 ${processed + 1} 条记录...`
      };
      mainWindow.webContents.send('progress-update', progress);

      // 构建API参数
      const apiParams: NASAApiParams = {
        latitude: record.latitude,
        longitude: record.longitude,
        start: parseInt(`${record.year}${record.month.toString().padStart(2, '0')}01`),
        end: parseInt(`${record.year}${record.month.toString().padStart(2, '0')}31`),
        community: 'AG',
        parameters: parameters.join(','),
        format: 'CSV',
        header: 'true'
      };

      // 调用NASA API
      const response = await axios.get('https://power.larc.nasa.gov/api/temporal/daily/point', {
        params: apiParams,
        timeout: 30000
      });

      // 解析CSV响应
      const csvData = Papa.parse(response.data, {
        header: true,
        skipEmptyLines: true
      });

      // 合并数据
      const mergedRecord = {
        ...record,
        ...csvData.data[0] // 取第一行数据
      };

      results.push(mergedRecord);
      successCount++;

      // 添加延迟避免API限制
      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (error) {
      console.error(`处理记录失败:`, error);
      errorCount++;
      
      // 发送错误信息
      const errorInfo: ErrorInfo = {
        code: 'PROCESSING_ERROR',
        message: `第 ${processed + 1} 条记录处理失败: ${error instanceof Error ? error.message : '未知错误'}`,
        details: { record, error }
      };
      mainWindow.webContents.send('error', errorInfo);
    }

    processed++;
  }

  // 保存结果
  if (results.length > 0) {
    const csv = Papa.unparse(results);
    await writeFile(outputPath, csv, 'utf-8');
  }

  // 发送完成信息
  const finalProgress: ProgressUpdate = {
    current: total,
    total,
    percentage: 100,
    message: `处理完成！成功: ${successCount}, 失败: ${errorCount}`
  };
  mainWindow.webContents.send('progress-update', finalProgress);
});

// 打开外部链接
ipcMain.handle('open-external', async (event, url: string): Promise<void> => {
  await shell.openExternal(url);
});

// 显示消息框
ipcMain.handle('show-message', async (event, options: any): Promise<number> => {
  const result = await dialog.showMessageBox(mainWindow, options);
  return result.response;
});