# 磁力拼图游戏

使用 TypeScript 开发的交互式磁力拼图游戏。

## 功能特性

- 🧲 磁力吸附系统：碎片具有正负磁极，相异相吸，相同排斥
- 🎯 5个关卡，难度递增（从 2x2 到 6x6）
- 🎨 3种主题：科技蓝、暖阳橙、暗夜紫
- 💡 道具系统：
  - 重置磁极：随机重置所有碎片的磁极
  - 自动吸附：自动寻找并合并一对可合并的碎片
  - 时间停止：暂停步数计数 5 秒
- ⚡ 磁力紊乱碎片：合并时会随机改变一个碎片的磁极
- 📊 本地存储：记录每关的最快通关时间
- 📱 支持触摸设备
- 🎬 流畅的物理动画效果

## 游戏玩法

1. 拖拽拼图碎片在画布上移动
2. 当两个相邻碎片靠近时，若磁极相反会自动吸附合并
3. 若磁极相同则会相互排斥
4. 在步数限制内将所有碎片合并成一个完整图片即可过关
5. 合理使用道具可以帮助你更快过关

## 运行项目

### 方法一：使用 Vite (推荐)

确保已安装 Node.js，然后运行：

```bash
npm install
npm run dev
```

游戏将在 http://localhost:3000 打开。

### 方法二：构建后运行

```bash
npm install
npm run build
```

然后在浏览器中打开 `dist/index.html`。

### 方法三：直接使用（需要简单服务器）

由于使用了 ES 模块，需要在本地服务器环境中运行。可以使用：

- VS Code 的 Live Server 扩展
- Python: `python -m http.server 3000`
- Node.js: `npx serve -l 3000`

## 项目结构

```
├── src/
│   ├── types.ts        # TypeScript 类型定义
│   ├── config.ts       # 游戏配置
│   ├── PuzzlePiece.ts  # 拼图碎片类
│   ├── Game.ts         # 游戏主逻辑类
│   ├── main.ts         # 入口文件
│   └── styles.css      # 样式文件
├── index.html          # HTML 模板
├── package.json        # 项目配置
├── tsconfig.json       # TypeScript 配置
└── vite.config.ts      # Vite 配置
```

## 技术栈

- TypeScript
- Canvas API
- Vite
- LocalStorage

## 关卡配置

| 关卡 | 网格大小 | 最大步数 | 磁力紊乱碎片数 |
|------|----------|----------|----------------|
| 1    | 2x2      | 20       | 0              |
| 2    | 3x3      | 35       | 1              |
| 3    | 4x4      | 50       | 2              |
| 4    | 5x5      | 70       | 3              |
| 5    | 6x6      | 100      | 4              |

## 许可证

MIT
