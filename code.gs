/**
 * 學生分組專題登記與查詢系統 - 修正版
 * ⭐ 可直接用瀏覽器開啟 HTML 檔案使用
 * Google Apps Script 後端程式
 */

// ==================== 系統設定 ====================
const SHEET_NAME = '專題資料表';
const SCRIPT_VERSION = '2.0.2-FIXED';

// ==================== API 主要進入點 ====================

/**
 * 處理 POST 請求（主要 API 端點）
 * ⭐ 從 POST body 讀取所有資料（包含 action）
 */
function doPost(e) {
  try {
    // ⭐ 從 POST body 讀取完整資料
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    Logger.log(`收到請求: ${action}`);
    Logger.log(`請求資料: ${JSON.stringify(data)}`);
    
    // 路由處理
    let result;
    
    switch(action) {
      case 'getProjectList':
        result = getProjectList();
        break;
        
      case 'addProject':
        result = addProject(data);
        break;
        
      case 'verifyPassword':
        result = verifyPassword(data.projectId, data.password);
        break;
        
      case 'updateProject':
        result = updateProject(data.projectId, data.formData, data.password);
        break;
        
      default:
        result = {
          success: false,
          message: '未知的操作：' + action
        };
    }
    
    // 回傳結果（Apps Script 預設就支援跨域，不需特別設定 CORS）
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('API 錯誤: ' + error.toString());
    Logger.log('錯誤堆疊: ' + error.stack);
    
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: 'API 錯誤：' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 處理 GET 請求（測試用 / API 說明頁）
 */
function doGet(e) {
  return HtmlService.createHtmlOutput(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>學生專題系統 API</title>
      <style>
        body {
          font-family: 'Microsoft JhengHei', Arial, sans-serif;
          padding: 40px;
          max-width: 800px;
          margin: 0 auto;
          background: #f5f5f5;
        }
        .container {
          background: white;
          padding: 30px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
          color: #2C3E50;
          border-bottom: 3px solid #E67E22;
          padding-bottom: 15px;
        }
        .status {
          background: #d4edda;
          color: #155724;
          padding: 15px;
          border-radius: 6px;
          margin: 20px 0;
          border-left: 4px solid #28a745;
        }
        .info {
          color: #555;
          line-height: 1.8;
        }
        code {
          background: #f4f4f4;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: 'Courier New', monospace;
        }
        ul {
          line-height: 2;
        }
        .version {
          color: #7f8c8d;
          font-size: 14px;
          margin-top: 30px;
          padding-top: 15px;
          border-top: 1px solid #ecf0f1;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📚 學生專題系統 API</h1>
        
        <div class="status">
          ✅ API 運作正常
        </div>
        
        <div class="info">
          <p><strong>版本:</strong> ${SCRIPT_VERSION}</p>
          <p>此為 API 後端端點，請從前端應用程式呼叫。</p>
          
          <h2>可用的 API 動作：</h2>
          <ul>
            <li><code>getProjectList</code> - 取得專題列表</li>
            <li><code>addProject</code> - 新增專題</li>
            <li><code>verifyPassword</code> - 驗證密碼</li>
            <li><code>updateProject</code> - 更新專題</li>
          </ul>
          
          <h2>使用方式：</h2>
          <p>所有請求都使用 POST 方法，並將 <code>action</code> 和其他參數放在 POST body 中：</p>
          <pre style="background: #f4f4f4; padding: 15px; border-radius: 6px; overflow-x: auto;">
POST ${ScriptApp.getService().getUrl()}
Content-Type: text/plain

{
  "action": "getProjectList"
}
          </pre>
          
          <h2>特點：</h2>
          <ul>
            <li>✅ 支援從本地檔案（file://）直接呼叫</li>
            <li>✅ 不需要額外的 CORS 設定</li>
            <li>✅ 簡單易用的 JSON API</li>
          </ul>
        </div>
        
        <div class="version">
          系統版本: ${SCRIPT_VERSION}<br>
          部署時間: ${new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })}
        </div>
      </div>
    </body>
    </html>
  `);
}

// ==================== 資料庫操作函數 ====================

/**
 * 初始化 Google Sheet 資料表結構
 */
function initializeSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (sheet) {
    const ui = SpreadsheetApp.getUi();
    const response = ui.alert(
      '確認初始化',
      '專題資料表已存在，是否要清空並重新初始化？\n（警告：此操作將刪除所有現有資料）',
      ui.ButtonSet.YES_NO
    );
    
    if (response == ui.Button.YES) {
      ss.deleteSheet(sheet);
    } else {
      ui.alert('已取消初始化作業');
      return;
    }
  }
  
  sheet = ss.insertSheet(SHEET_NAME);
  
  const headers = [
    '登記時間',
    '專題名稱',
    '功能說明',
    '成員1姓名',
    '成員1學號',
    '成員2姓名',
    '成員2學號',
    '成員3姓名',
    '成員3學號',
    '修改密碼',
    '最後修改時間'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#2C3E50')
             .setFontColor('#FFFFFF')
             .setFontWeight('bold')
             .setHorizontalAlignment('center');
  
  sheet.setFrozenRows(1);
  
  for (let i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
  
  sheet.setColumnWidth(2, 300);
  sheet.setColumnWidth(3, 400);
  
  const lastRow = sheet.getMaxRows();
  sheet.getRange(2, 10, lastRow - 1, 1).setNumberFormat('@STRING@');
  
  SpreadsheetApp.getUi().alert('✅ 資料表初始化完成！');
  Logger.log('專題資料表初始化完成');
}

/**
 * 新增測試資料
 */
function addTestData() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    SpreadsheetApp.getUi().alert('❌ 請先執行 initializeSheet() 初始化資料表');
    return;
  }
  
  const testData = [
    [
      new Date(),
      '智慧校園導覽系統',
      '開發一個基於 AR 技術的校園導覽 App，新生可透過手機掃描建築物即時顯示相關資訊，包含教室位置、歷史介紹、社團活動等。系統整合 Google Maps API 提供最佳路徑規劃。',
      '王小明',
      'A1234567',
      '李小華',
      'A1234568',
      '張小美',
      'A1234569',
      'test123',
      new Date()
    ],
    [
      new Date(),
      '線上選課輔助系統',
      '針對選課期間系統塞車問題，開發一個自動監控選課狀態的工具。可設定想選的課程清單，系統自動檢查餘額並在有名額時發送通知。提供課程評價、時間衝堂檢查等功能。',
      '陳大勇',
      'B2345678',
      '林小芳',
      'B2345679',
      '',
      '',
      'pass456',
      new Date()
    ],
    [
      new Date(),
      '永續校園資源回收追蹤平台',
      '建立校園資源回收數據視覺化平台，統計各系所、宿舍的回收成效。學生可透過掃描 QR Code 記錄回收行為累積環保點數，兌換校內商店優惠。希望提升師生環保意識。',
      '黃志明',
      'C3456789',
      '吳佩珊',
      'C3456790',
      '劉建國',
      'C3456791',
      'eco2024',
      new Date()
    ]
  ];
  
  const startRow = sheet.getLastRow() + 1;
  sheet.getRange(startRow, 1, testData.length, testData[0].length).setValues(testData);
  
  sheet.getRange(startRow, 1, testData.length, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sheet.getRange(startRow, 11, testData.length, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  
  const passwordRange = sheet.getRange(startRow, 10, testData.length, 1);
  passwordRange.setNumberFormat('@STRING@');
  const passwords = testData.map(row => [String(row[9])]);
  passwordRange.setValues(passwords);
  
  SpreadsheetApp.getUi().alert(`✅ 已新增 ${testData.length} 筆測試資料`);
  Logger.log(`新增 ${testData.length} 筆測試資料`);
}

/**
 * 取得所有專題列表（不含密碼）
 */
function getProjectList() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return { success: false, message: '資料表不存在，請先初始化' };
    }
    
    const lastRow = sheet.getLastRow();
    
    if (lastRow < 2) {
      return { success: true, data: [] };
    }
    
    const data = sheet.getRange(2, 1, lastRow - 1, 11).getValues();
    
    const projects = data.map((row, index) => ({
      id: index + 2,
      registerTime: Utilities.formatDate(new Date(row[0]), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
      projectName: row[1],
      description: row[2],
      members: [
        { name: row[3], studentId: row[4] },
        row[5] ? { name: row[5], studentId: row[6] } : null,
        row[7] ? { name: row[7], studentId: row[8] } : null
      ].filter(m => m !== null),
      lastModified: row[10] ? Utilities.formatDate(new Date(row[10]), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : ''
    }));
    
    return { success: true, data: projects };
    
  } catch (error) {
    Logger.log('getProjectList 錯誤: ' + error.toString());
    return { success: false, message: '取得資料時發生錯誤：' + error.toString() };
  }
}

/**
 * 新增專題
 */
function addProject(formData) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return { success: false, message: '資料表不存在，請先初始化' };
    }
    
    if (!formData.projectName || !formData.description || !formData.password) {
      return { success: false, message: '請填寫所有必填欄位' };
    }
    
    if (!formData.members || formData.members.length < 2 || formData.members.length > 3) {
      return { success: false, message: '成員數量必須為 2-3 位' };
    }
    
    if (formData.projectName.length > 50) {
      return { success: false, message: '專題名稱不可超過 50 字' };
    }
    
    if (formData.description.length > 500) {
      return { success: false, message: '功能說明不可超過 500 字' };
    }
    
    const now = new Date();
    const rowData = [
      now,
      formData.projectName,
      formData.description,
      formData.members[0].name,
      formData.members[0].studentId,
      formData.members[1]?.name || '',
      formData.members[1]?.studentId || '',
      formData.members[2]?.name || '',
      formData.members[2]?.studentId || '',
      formData.password,
      now
    ];
    
    const newRow = sheet.getLastRow() + 1;
    sheet.getRange(newRow, 1, 1, rowData.length).setValues([rowData]);
    
    sheet.getRange(newRow, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(newRow, 11).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    const passwordCell = sheet.getRange(newRow, 10);
    passwordCell.setNumberFormat('@STRING@');
    passwordCell.setValue(String(formData.password));
    
    return { 
      success: true, 
      message: '✅ 專題登記成功！',
      projectId: newRow
    };
    
  } catch (error) {
    Logger.log('addProject 錯誤: ' + error.toString());
    return { success: false, message: '新增專題時發生錯誤：' + error.toString() };
  }
}

/**
 * 驗證修改密碼
 */
function verifyPassword(projectId, password) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return { success: false, message: '資料表不存在' };
    }
    
    const storedPassword = sheet.getRange(projectId, 10).getValue();
    
    const storedPasswordStr = String(storedPassword);
    const inputPasswordStr = String(password);
    
    if (storedPasswordStr === inputPasswordStr) {
      const rowData = sheet.getRange(projectId, 1, 1, 11).getValues()[0];
      
      return {
        success: true,
        data: {
          projectName: rowData[1],
          description: rowData[2],
          members: [
            { name: rowData[3], studentId: rowData[4] },
            rowData[5] ? { name: rowData[5], studentId: rowData[6] } : null,
            rowData[7] ? { name: rowData[7], studentId: rowData[8] } : null
          ].filter(m => m !== null)
        }
      };
    } else {
      return { success: false, message: '❌ 密碼錯誤' };
    }
    
  } catch (error) {
    Logger.log('verifyPassword 錯誤: ' + error.toString());
    return { success: false, message: '驗證時發生錯誤：' + error.toString() };
  }
}

/**
 * 更新專題資料
 */
function updateProject(projectId, formData, password) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return { success: false, message: '資料表不存在' };
    }
    
    const storedPassword = sheet.getRange(projectId, 10).getValue();
    
    const storedPasswordStr = String(storedPassword);
    const inputPasswordStr = String(password);
    
    if (storedPasswordStr !== inputPasswordStr) {
      return { success: false, message: '❌ 密碼錯誤' };
    }
    
    if (!formData.projectName || !formData.description) {
      return { success: false, message: '請填寫所有必填欄位' };
    }
    
    if (!formData.members || formData.members.length < 2 || formData.members.length > 3) {
      return { success: false, message: '成員數量必須為 2-3 位' };
    }
    
    if (formData.projectName.length > 50) {
      return { success: false, message: '專題名稱不可超過 50 字' };
    }
    
    if (formData.description.length > 500) {
      return { success: false, message: '功能說明不可超過 500 字' };
    }
    
    sheet.getRange(projectId, 2).setValue(formData.projectName);
    sheet.getRange(projectId, 3).setValue(formData.description);
    sheet.getRange(projectId, 4).setValue(formData.members[0].name);
    sheet.getRange(projectId, 5).setValue(formData.members[0].studentId);
    sheet.getRange(projectId, 6).setValue(formData.members[1]?.name || '');
    sheet.getRange(projectId, 7).setValue(formData.members[1]?.studentId || '');
    sheet.getRange(projectId, 8).setValue(formData.members[2]?.name || '');
    sheet.getRange(projectId, 9).setValue(formData.members[2]?.studentId || '');
    
    const now = new Date();
    sheet.getRange(projectId, 11).setValue(now);
    sheet.getRange(projectId, 11).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    
    return { 
      success: true, 
      message: '✅ 專題資料更新成功！'
    };
    
  } catch (error) {
    Logger.log('updateProject 錯誤: ' + error.toString());
    return { success: false, message: '更新專題時發生錯誤：' + error.toString() };
  }
}

/**
 * 修正現有專題的密碼格式
 */
function fixExistingPasswords() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      SpreadsheetApp.getUi().alert('❌ 資料表不存在，請先執行 initializeSheet()');
      return;
    }
    
    const lastRow = sheet.getLastRow();
    
    if (lastRow < 2) {
      SpreadsheetApp.getUi().alert('ℹ️ 沒有資料需要修正');
      return;
    }
    
    const passwords = sheet.getRange(2, 10, lastRow - 1, 1).getValues();
    
    const fixedPasswords = passwords.map(row => [String(row[0])]);
    sheet.getRange(2, 10, lastRow - 1, 1).setValues(fixedPasswords);
    
    sheet.getRange(2, 10, lastRow - 1, 1).setNumberFormat('@STRING@');
    
    SpreadsheetApp.getUi().alert(`✅ 已修正 ${lastRow - 1} 筆專題的密碼格式`);
    Logger.log(`修正 ${lastRow - 1} 筆專題的密碼格式`);
    
  } catch (error) {
    Logger.log('fixExistingPasswords 錯誤: ' + error.toString());
    SpreadsheetApp.getUi().alert('❌ 修正時發生錯誤：' + error.toString());
  }
}