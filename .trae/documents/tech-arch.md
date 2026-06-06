## 1. 架构设计

```mermaid
graph TD
    subgraph "前端应用"
        A["Vue 3 组件层"] --> B["状态管理层 (Pinia)"]
        B --> C["SQL 生成引擎"]
        A --> D["CodeMirror 编辑器"]
        A --> E["拖拽交互层"]
    end
    subgraph "数据层"
        F["Mock 表结构数据"]
        G["Mock 结果数据"]
        H["本地存储 (模板管理)"]
    end
    B --> F
    B --> G
    C --> D
    E --> B
    B --> H
```

## 2. 技术描述

- **前端**：Vue 3 + TypeScript + Vite + Tailwind CSS 3
- **状态管理**：Pinia
- **代码编辑器**：CodeMirror 6 + @codemirror/lang-sql
- **图标**：lucide-vue-next
- **初始化工具**：vite-init (vue-ts 模板)
- **数据库**：Mock 数据，使用 JSON 模拟表结构和查询结果
- **存储**：localStorage 保存查询模板

## 3. 目录结构

```
src/
├── components/
│   ├── TablePanel.vue        # 左侧表结构面板
│   ├── QueryBuilder.vue      # 中间查询构建区
│   ├── SelectBlock.vue       # SELECT 条件块
│   ├── WhereBlock.vue        # WHERE 条件块（支持嵌套）
│   ├── JoinBlock.vue         # JOIN 条件块
│   ├── GroupByBlock.vue      # GROUP BY 条件块
│   ├── OrderByBlock.vue      # ORDER BY 条件块
│   ├── LimitBlock.vue        # LIMIT 条件块
│   ├── ConditionRow.vue      # 单个条件行组件
│   ├── SqlEditor.vue         # CodeMirror SQL 编辑器
│   ├── ResultPreview.vue     # 结果预览表格
│   ├── Toolbar.vue           # 顶部工具栏
│   └── TemplateModal.vue     # 保存/加载模板弹窗
├── composables/
│   ├── useDragDrop.ts        # 拖拽逻辑
│   └── useSqlGenerator.ts    # SQL 生成逻辑
├── stores/
│   └── queryStore.ts         # 查询状态管理
├── types/
│   └── index.ts              # 类型定义
├── mock/
│   ├── tables.ts             # 表结构 mock 数据
│   └── results.ts            # 查询结果 mock 数据
├── utils/
│   └── sqlFormatter.ts       # SQL 格式化工具
├── App.vue
├── main.ts
└── style.css
```

## 4. 核心类型定义

```typescript
// 字段定义
interface Column {
  name: string;
  type: string;
  table: string;
}

// 表定义
interface Table {
  name: string;
  columns: Column[];
}

// SELECT 项
interface SelectItem {
  id: string;
  table: string;
  column: string;
  alias?: string;
  aggregate?: 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';
}

// WHERE 条件
interface WhereCondition {
  id: string;
  type: 'condition' | 'group';
  logic?: 'AND' | 'OR';
  // condition 类型
  table?: string;
  column?: string;
  operator?: string;
  value?: string;
  // group 类型
  children?: WhereCondition[];
}

// JOIN 定义
interface JoinItem {
  id: string;
  type: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
  table: string;
  leftTable: string;
  leftColumn: string;
  rightColumn: string;
}

// ORDER BY 项
interface OrderByItem {
  id: string;
  table: string;
  column: string;
  direction: 'ASC' | 'DESC';
}

// 查询状态
interface QueryState {
  selectItems: SelectItem[];
  whereConditions: WhereCondition[];
  joins: JoinItem[];
  groupBy: { table: string; column: string }[];
  orderBy: OrderByItem[];
  limit: { offset: number; count: number } | null;
  mainTable: string;
}
```

## 5. SQL 生成规则

1. **SELECT 子句**：拼接所有 SelectItem，支持聚合函数和别名
2. **FROM 子句**：使用 mainTable 作为主表
3. **JOIN 子句**：按 joins 数组顺序生成 JOIN ... ON ...
4. **WHERE 子句**：递归遍历 WhereCondition 树，处理 AND/OR 逻辑和括号嵌套
5. **GROUP BY 子句**：拼接分组字段
6. **ORDER BY 子句**：拼接排序字段和方向
7. **LIMIT 子句**：生成 LIMIT offset, count

## 6. 数据模型

### 6.1 Mock 表结构
- users 表：id, name, email, age, created_at, status
- orders 表：id, user_id, amount, status, created_at
- products 表：id, name, price, category, stock
- order_items 表：id, order_id, product_id, quantity, unit_price

### 6.2 查询模板存储
使用 localStorage 存储，key 为 `sql_templates`，格式：
```json
[
  { "id": "1", "name": "用户订单统计", "queryState": {...}, "createdAt": "..." }
]
```
