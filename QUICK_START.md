# 快速開始指南

## 🚀 5 分鐘部署

### 1️⃣ 建立 Google Sheet

登入 Google Drive，新建一個試算表，記下 Sheet ID。

### 2️⃣ 設定後端

```
擴充功能 → Apps Script → 貼上 code.gs 內容 → 儲存
```

### 3️⃣ 初始化

```
執行函數：initializeSheet
執行函數：addTestData（選用）
```

### 4️⃣ 部署 API

```
部署 → 新增部署 → 網頁應用程式
執行身分：我
存取權：所有人
→ 複製 URL
```

### 5️⃣ 設定前端

開啟 `index.html`，找到：
```javascript
const API_URL = 'YOUR_APPS_SCRIPT_URL_HERE';
```
改為您的 URL，儲存。

### 6️⃣ 完成！

直接開啟 `index.html`，或上傳至 GitHub Pages。

---

## 📋 檔案清單

- `index.html` - 前端介面
- `code.gs` - 後端 API
- `README.md` - 完整說明文件
- `QUICK_START.md` - 本快速指南

## ⚠️ 常見錯誤

### Failed to fetch
→ 檢查 API_URL 是否正確設定

### 資料表不存在
→ 執行 `initializeSheet` 函數

### 授權問題
→ 第一次執行需完成授權流程

---

詳細說明請參考 [README.md](README.md)
