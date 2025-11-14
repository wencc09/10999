# 檔案結構說明

## 📂 專案檔案

```
project/
├── index.html          # 前端介面（必需）
├── code.gs             # 後端 API（必需）
├── README.md           # 完整說明文件
├── QUICK_START.md      # 快速開始指南
└── FILES.md            # 本檔案說明
```

## 📄 檔案說明

### index.html
**類型**：前端介面  
**大小**：~45 KB  
**說明**：單一 HTML 檔案，包含完整的前端功能（HTML + CSS + JavaScript）

**使用方式**：
1. 設定 API_URL（第 775 行）
2. 直接用瀏覽器開啟，或上傳至網站伺服器

**特點**：
- 無需編譯或建置
- 支援本機檔案開啟（file://）
- 支援 GitHub Pages 部署
- 響應式設計，支援行動裝置

---

### code.gs
**類型**：Google Apps Script  
**大小**：~18 KB  
**說明**：後端 API 程式碼，處理所有資料操作

**部署位置**：Google Apps Script 編輯器

**主要函數**：
- `doPost(e)` - API 主要進入點
- `doGet(e)` - API 說明頁面
- `initializeSheet()` - 初始化資料表
- `addTestData()` - 新增測試資料
- `getProjectList()` - 取得專題列表
- `addProject(formData)` - 新增專題
- `verifyPassword(projectId, password)` - 驗證密碼
- `updateProject(projectId, formData, password)` - 更新專題

---

### README.md
**類型**：說明文件  
**格式**：Markdown  
**說明**：完整的系統說明與部署指南

**內容**：
- 系統簡介與特色
- 功能列表
- 系統架構
- 詳細部署步驟
- 使用說明
- 常見問題
- 維護管理指南

---

### QUICK_START.md
**類型**：快速指南  
**格式**：Markdown  
**說明**：5 分鐘快速部署指南

**適用對象**：
- 熟悉基本操作的使用者
- 需要快速部署的情境

---

### FILES.md
**類型**：檔案說明  
**格式**：Markdown  
**說明**：本檔案，說明專案檔案結構

---

## 🔧 自訂修改

### 修改前端樣式
編輯 `index.html` 中的 `<style>` 區塊（第 7-505 行）

### 修改功能邏輯
編輯 `index.html` 中的 `<script>` 區塊（第 775-1244 行）

### 修改後端邏輯
編輯 `code.gs` 中的相應函數

### 修改資料結構
1. 修改 `code.gs` 中的 `initializeSheet()` 函數
2. 重新執行初始化
3. 相應修改前端欄位

---

## 📦 版本控制建議

**Git 管理**：
```
git init
git add index.html code.gs README.md
git commit -m "Initial commit"
```

**備份建議**：
- 定期備份 Google Sheets 資料
- 保存不同版本的 code.gs
- 記錄 Apps Script 的部署 URL

---

## 🔗 相關連結

- [Google Apps Script 官方文件](https://developers.google.com/apps-script)
- [Google Sheets API](https://developers.google.com/sheets/api)
- [GitHub Pages 說明](https://pages.github.com/)

---

**最後更新**：2025-11-05
