# 桃花AI — 智能缘分配对小程序

<p align="center">
  <strong>基于传统命理学（星座 · 生肖 · 八字五行）的智能配对微信小程序</strong>
</p>

---

## 项目简介

桃花AI 是一款娱乐性质的缘分配对微信小程序，融合中国传统命理学与现代 AI 技术，为用户提供有趣的配对测算、正缘画像和分手复合分析。

## 功能特性

### 缘分配对
- **快速配对** — 仅需生日，基于星座(50%) + 生肖(50%) 计算配对指数
- **完整配对** — 输入出生时辰，星座(30%) + 生肖(30%) + 八字五行(40%) 三维度深度分析
- AI 解读配对报告（后端 API 加持，本地 mock 降级）

### 正缘测算
- 根据八字五行分析正缘特征（外貌、性格、职业）
- AI 生成正缘画像，预测相遇时机与场景
- Canvas 海报分享功能

### 分手复合分析
- AI 分析复合可能性与建议

### 测算记录
- 本地持久化保存历史记录（最多 50 条）
- 支持查看详情与删除

## 技术架构

### 页面流程

```
首页 (tabBar) ─→ 配对测算 (tabBar) ─→ 配对结果详情
              ─→ 正缘测算 (tabBar) ─→ 正缘画像详情
              ─→ 分手复合           ─→ 分手结果详情
              ─→ 历史记录 (tabBar)
```

### 算法模块

| 模块 | 说明 |
|------|------|
| `utils/matchData.js` | 12 星座四象配对（火土风水），同象 90+，互补 80+，对冲降低 |
| `utils/zodiacData.js` | 12 生肖六合/三合/六冲，六合 95+，三合 85+，六冲 60+ |
| `utils/baziCalc.js` | 八字天干地支推算 + 五行分布 + 互补性评分 |
| `utils/matchEngine.js` | 综合配对引擎，整合三层算法 |
| `utils/api.js` | 后端 AI API 调用（配对解读/正缘画像/分手分析），含本地 mock 降级 |

### 数据层

- **`app.js` globalData**: `matchHistory[]` + `userInfo`，通过 `wx.setStorageSync` 持久化（`taohua_` 前缀）
- **结果传递**: 通过 `wx.setStorageSync('taohua_current_result', ...)` 传递到详情页
- **分数范围**: 所有配对分数锁定在 60-100 区间

### 组件

- **`poster/poster`**: Canvas 2D 海报生成，用于分享配对结果和正缘画像

## 项目结构

```
taohua-ai/
├── app.js                    # 小程序入口，全局数据管理
├── app.json                  # 小程序配置（页面路由、tabBar）
├── app.wxss                  # 全局样式（粉色主题 #ff6b9d）
├── project.config.json       # 微信开发者工具项目配置
├── sitemap.json              # 小程序搜索配置
├── pages/
│   ├── index/                # 首页
│   ├── match/                # 配对测算（输入双方信息）
│   ├── match-result/         # 配对结果详情页
│   ├── soulmate/             # 正缘测算（输入个人信息）
│   ├── soulmate-result/      # 正缘画像详情页
│   ├── breakup/              # 分手复合（输入关系信息）
│   ├── breakup-result/       # 分手分析结果页
│   └── history/              # 测算历史记录
├── components/
│   └── poster/               # Canvas 2D 海报分享组件
├── utils/
│   ├── matchData.js          # 星座配对算法与数据
│   ├── zodiacData.js         # 生肖配对算法与数据
│   ├── baziCalc.js           # 八字五行计算模块
│   ├── matchEngine.js        # 综合配对引擎
│   └── api.js                # API 统一管理（含降级 mock）
└── images/                   # 图标与图片资源
```

## 快速开始

### 环境要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 基础库 3.3.4+

### 运行步骤

```bash
# 1. 克隆项目
git clone https://github.com/<your-username>/taohua-ai.git

# 2. 用微信开发者工具打开项目
#    导入项目目录，填入你自己的 AppID

# 3. 点击"编译"即可预览
```

> **注意**: 本项目无构建步骤、无 npm 依赖。编辑源码后开发者工具自动热重载。

### 后端 API（可选）

小程序支持后端 AI 增强功能，需要部署配套后端服务。如果未部署后端，所有功能会自动降级为本地确定性 mock 数据，不影响基本使用。

API 接口：
- `POST /match` — 配对 AI 解读
- `POST /soulmate` — 正缘画像生成
- `POST /breakup` — 分手复合分析

## 设计规范

- **主题色**: `#ff6b9d`（粉色）
- **背景色**: `#fff0f5`
- **单位**: rpx（750rpx = 屏幕宽度）
- **全局样式类**: `.card`, `.btn-primary`, `.btn-secondary`, `.score-ring` 等

## 免责声明

本项目仅供娱乐参考，所有命理分析结果均为算法模拟，不构成任何真实预测或建议。请勿过度迷信。

## 许可证

MIT
