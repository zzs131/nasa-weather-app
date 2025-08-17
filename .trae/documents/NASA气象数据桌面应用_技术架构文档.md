# NASA气象数据桌面应用 - 技术架构文档

## 1. Architecture design

```mermaid
graph TD
    A[用户界面] --> B[Electron主进程]
    B --> C[React渲染进程]
    C --> D[文件系统API]
    C --> E[NASA POWER API]
    B --> F[本地文件存储]
    
    subgraph "前端层"
        C
    end
    
    subgraph "桌面应用层"
        B
        D
        F
    end
    
    subgraph "外部服务"
        E
    end
```

## 2. Technology Description

- Frontend: React@18 + TypeScript + Tailwind CSS + Vite
- Desktop Framework: Electron@latest
- State Management: Zustand
- UI Components: Ant Design
- File Processing: Papa Parse (CSV处理)
- HTTP Client: Axios
- Build Tool: Electron Builder

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | 主界面页面，包含文件选择、参数配置、操作控制和进度显示 |
| /settings | 设置页面，配置API参数、数据参数选择和输出格式 |
| /results | 结果查看页面，数据预览、导出选项和历史记录 |

## 4. API definitions

### 4.1 Core API

**NASA POWER API调用**
```
GET https://power.larc.nasa.gov/api/temporal/monthly/point
```

Request Parameters:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| latitude | number | true | 纬度坐标 |
| longitude | number | true | 经度坐标 |
| start | number | true | 开始年份 |
| end | number | true | 结束年份 |
| community | string | true | 数据社区类型，固定为"ag" |
| parameters | string | true | 逗号分隔的参数列表 |
| format | string | true | 返回格式，固定为"CSV" |
| header | string | true | 是否包含头部，固定为"true" |

**文件操作API（Electron主进程）**
```
ipcRenderer.invoke('select-file')
ipcRenderer.invoke('select-save-path')
ipcRenderer.invoke('save-file', data, path)
ipcRenderer.invoke('read-csv', filePath)
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[React渲染进程] --> B[IPC通信层]
    B --> C[Electron主进程]
    C --> D[文件系统模块]
    C --> E[网络请求模块]
    C --> F[数据处理模块]
    
    subgraph "渲染进程"
        A
    end
    
    subgraph "主进程"
        C
        D
        E
        F
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    CSV_FILE ||--o{ COORDINATE_RECORD : contains
    COORDINATE_RECORD ||--o{ WEATHER_DATA : generates
    PROCESSING_JOB ||--o{ COORDINATE_RECORD : processes
    
    CSV_FILE {
        string filePath
        string fileName
        number recordCount
        date uploadTime
    }
    
    COORDINATE_RECORD {
        number latitude
        number longitude
        number year
        number month
        string monthAbbr
        string status
    }
    
    WEATHER_DATA {
        string parameter
        number value
        string unit
        date retrievedAt
    }
    
    PROCESSING_JOB {
        string jobId
        string status
        number progress
        date startTime
        date endTime
        string outputPath
    }
```

### 6.2 Data Definition Language

**TypeScript接口定义**

```typescript
// 坐标记录接口
interface CoordinateRecord {
  latitude: number;
  longitude: number;
  year: number;
  month: number;
  monthAbbr: string;
  [key: string]: any; // 用于存储气象数据
}

// 气象参数配置
interface WeatherParameter {
  key: string;
  name: string;
  unit: string;
  description: string;
  selected: boolean;
}

// 处理任务状态
interface ProcessingJob {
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
interface AppConfig {
  apiTimeout: number;
  maxRetries: number;
  retryDelay: number;
  outputFormat: 'csv' | 'excel';
  outputEncoding: 'utf-8' | 'gbk';
  defaultSavePath: string;
}

// API响应数据
interface NASAApiResponse {
  status: number;
  data: string; // CSV格式的原始数据
}

// 文件选择结果
interface FileSelection {
  filePath: string;
  fileName: string;
  fileSize: number;
  recordCount: number;
  columns: string[];
  preview: CoordinateRecord[];
}
```

**本地存储数据结构**

```typescript
// 应用状态存储（使用localStorage）
interface AppState {
  recentFiles: string[];
  lastSavePath: string;
  userConfig: AppConfig;
  processingHistory: ProcessingJob[];
}

// 气象参数默认配置
const DEFAULT_PARAMETERS: WeatherParameter[] = [
  {
    key: 'ALLSKY_KT',
    name: '全天空晴空指数',
    unit: '',
    description: '大气透明度指标',
    selected: true
  },
  {
    key: 'T2M',
    name: '2米气温',
    unit: '℃',
    description: '地面2米高度的气温',
    selected: true
  },
  {
    key: 'PRECTOTCORR',
    name: '降水量',
    unit: 'mm',
    description: '修正后的总降水量',
    selected: true
  }
  // ... 其他参数
];
```