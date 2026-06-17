## 1. 架构设计

```mermaid
graph TD
    A["前端应用 React 18"] --> B["后端API Express 4"]
    B --> C["SQLite 数据库"]
    A --> D["Zustand 状态管理"]
    A --> E["Tailwind CSS 样式"]
    A --> F["Recharts 图表"]
    A --> G["React Router 路由"]
    B --> H["TypeScript 类型系统"]
    C --> I["better-sqlite3 ORM"]
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite@5 + TailwindCSS@3 + Zustand@4 + React Router@6 + Recharts@2 + lucide-react@0.294
- **初始化工具**：vite-init 使用 react-express-ts 模板
- **后端**：Express@4 + TypeScript + better-sqlite3
- **数据库**：SQLite（内嵌，无需额外安装），包含完整mock数据
- **状态管理**：Zustand 用于前端全局状态管理
- **日期处理**：date-fns 用于有效期计算和日期格式化

## 3. 路由定义

| 路由路径 | 页面组件 | 功能说明 |
|----------|----------|----------|
| / | Dashboard | 资产总览仪表盘 |
| /trademarks | TrademarkList | 商标列表页 |
| /trademarks/:id | TrademarkDetail | 商标详情页 |
| /trademarks/new | TrademarkForm | 新增商标页 |
| /patents | PatentList | 专利列表页 |
| /patents/:id | PatentDetail | 专利详情页 |
| /patents/new | PatentForm | 新增专利页 |
| /applications | ApplicationList | 申请跟踪列表 |
| /licenses | LicenseList | 授权管理列表 |
| /licenses/new | LicenseForm | 新增授权页 |
| /infringements | InfringementList | 侵权监测列表 |
| /infringements/new | InfringementForm | 新增侵权线索页 |
| /reminders | ReminderList | 续费提醒中心 |
| /reports | ReportCenter | 报表中心 |

## 4. API 定义

### 4.1 商标 API

| 方法 | 路径 | 描述 | 请求体 | 响应 |
|------|------|------|--------|------|
| GET | /api/trademarks | 获取商标列表 | - | Trademark[] |
| GET | /api/trademarks/:id | 获取商标详情 | - | Trademark |
| POST | /api/trademarks | 创建商标 | TrademarkInput | Trademark |
| PUT | /api/trademarks/:id | 更新商标 | TrademarkInput | Trademark |
| DELETE | /api/trademarks/:id | 删除商标 | - | { success: boolean } |

### 4.2 专利 API

| 方法 | 路径 | 描述 | 请求体 | 响应 |
|------|------|------|--------|------|
| GET | /api/patents | 获取专利列表 | - | Patent[] |
| GET | /api/patents/:id | 获取专利详情 | - | Patent |
| POST | /api/patents | 创建专利 | PatentInput | Patent |
| PUT | /api/patents/:id | 更新专利 | PatentInput | Patent |
| DELETE | /api/patents/:id | 删除专利 | - | { success: boolean } |

### 4.3 申请跟踪 API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/applications | 获取申请列表 |
| POST | /api/applications | 创建申请记录 |
| PUT | /api/applications/:id | 更新申请状态 |
| POST | /api/applications/:id/notes | 添加进度备注 |

### 4.4 授权管理 API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/licenses | 获取授权列表 |
| POST | /api/licenses | 创建授权记录 |
| PUT | /api/licenses/:id | 更新授权信息 |
| DELETE | /api/licenses/:id | 删除授权记录 |

### 4.5 侵权监测 API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/infringements | 获取侵权线索列表 |
| POST | /api/infringements | 创建侵权线索 |
| PUT | /api/infringements/:id | 更新处理进度 |

### 4.6 统计与提醒 API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/stats/dashboard | 获取仪表盘统计数据 |
| GET | /api/reminders | 获取到期提醒列表 |
| GET | /api/reports/summary | 获取资产总览报表数据 |

### 4.7 TypeScript 类型定义

```typescript
// 知识产权基类
interface IntellectualProperty {
  id: string;
  applicationNumber: string;
  category: string;
  region: string;
  applicationDate: string;
  grantDate?: string;
  name: string;
  status: 'pending' | 'granted' | 'expired' | 'abandoned';
  expiryDate: string;
  createdAt: string;
  updatedAt: string;
}

interface Trademark extends IntellectualProperty {
  type: 'trademark';
  trademarkClass: string[];
  registrationNumber?: string;
}

interface Patent extends IntellectualProperty {
  type: 'patent';
  patentType: 'invention' | 'utility' | 'design';
  inventor: string;
  applicant: string;
}

interface Application {
  id: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  status: 'submitted' | 'accepted' | 'examining' | 'publication' | 'granted' | 'rejected';
  agency: string;
  notes: ApplicationNote[];
  createdAt: string;
}

interface ApplicationNote {
  id: string;
  date: string;
  content: string;
  fileUrl?: string;
}

interface License {
  id: string;
  trademarkId: string;
  partnerName: string;
  scope: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'pending_renewal';
  createdAt: string;
}

interface Infringement {
  id: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  description: string;
  foundDate: string;
  infringer: string;
  status: 'investigating' | 'letter_sent' | 'litigation' | 'settled' | 'closed';
  notes: string;
  createdAt: string;
}

interface Reminder {
  id: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  ipName: string;
  expiryDate: string;
  daysRemaining: number;
  level: 'warning' | 'urgent';
  type: 'expiry' | 'license_renewal';
}
```

## 5. 服务器架构图

```mermaid
graph TD
    A["Express 路由层"] --> B["Controller 控制层"]
    B --> C["Service 业务逻辑层"]
    C --> D["Repository 数据访问层"]
    D --> E["SQLite 数据库"]
    F["Zustand 前端状态"] --> G["API 客户端"]
    G --> A
```

## 6. 数据模型

### 6.1 数据模型ER图

```mermaid
erDiagram
    TRADEMARK {
        string id PK
        string applicationNumber
        string name
        string category
        string region
        date applicationDate
        date grantDate
        date expiryDate
        string status
        string trademarkClass
        string registrationNumber
    }
    
    PATENT {
        string id PK
        string applicationNumber
        string name
        string category
        string region
        date applicationDate
        date grantDate
        date expiryDate
        string status
        string patentType
        string inventor
        string applicant
    }
    
    APPLICATION {
        string id PK
        string ipId FK
        string ipType
        string status
        string agency
        date createdAt
    }
    
    APPLICATION_NOTE {
        string id PK
        string applicationId FK
        date date
        string content
        string fileUrl
    }
    
    LICENSE {
        string id PK
        string trademarkId FK
        string partnerName
        string scope
        date startDate
        date endDate
        string status
    }
    
    INFRINGEMENT {
        string id PK
        string ipId FK
        string ipType
        string description
        date foundDate
        string infringer
        string status
        string notes
    }
    
    TRADEMARK ||--o{ APPLICATION : "has"
    PATENT ||--o{ APPLICATION : "has"
    APPLICATION ||--o{ APPLICATION_NOTE : "has"
    TRADEMARK ||--o{ LICENSE : "licensed to"
    TRADEMARK ||--o{ INFRINGEMENT : "infringed"
    PATENT ||--o{ INFRINGEMENT : "infringed"
```

### 6.2 数据定义语言 (DDL)

```sql
CREATE TABLE trademarks (
  id TEXT PRIMARY KEY,
  application_number TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  region TEXT NOT NULL,
  application_date TEXT NOT NULL,
  grant_date TEXT,
  expiry_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  trademark_class TEXT NOT NULL,
  registration_number TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE patents (
  id TEXT PRIMARY KEY,
  application_number TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  region TEXT NOT NULL,
  application_date TEXT NOT NULL,
  grant_date TEXT,
  expiry_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  patent_type TEXT NOT NULL,
  inventor TEXT NOT NULL,
  applicant TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  ip_id TEXT NOT NULL,
  ip_type TEXT NOT NULL,
  status TEXT NOT NULL,
  agency TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE application_notes (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL,
  date TEXT NOT NULL,
  content TEXT NOT NULL,
  file_url TEXT,
  FOREIGN KEY (application_id) REFERENCES applications(id)
);

CREATE TABLE licenses (
  id TEXT PRIMARY KEY,
  trademark_id TEXT NOT NULL,
  partner_name TEXT NOT NULL,
  scope TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  FOREIGN KEY (trademark_id) REFERENCES trademarks(id)
);

CREATE TABLE infringements (
  id TEXT PRIMARY KEY,
  ip_id TEXT NOT NULL,
  ip_type TEXT NOT NULL,
  description TEXT NOT NULL,
  found_date TEXT NOT NULL,
  infringer TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'investigating',
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_trademarks_expiry ON trademarks(expiry_date);
CREATE INDEX idx_patents_expiry ON patents(expiry_date);
CREATE INDEX idx_licenses_end ON licenses(end_date);
CREATE INDEX idx_applications_ip ON applications(ip_id, ip_type);
```
