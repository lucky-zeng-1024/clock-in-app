# 打卡提醒应用

一个基于NativeScript开发的Android打卡提醒应用，具有持久化通知功能。

## 功能特点

- ✅ 自定义提醒时间段设置（如08:30~08:50）
- ✅ 时间段内自动弹出持久化通知
- ✅ 通知栏无法直接移除，必须进入应用确认打卡
- ✅ 打卡记录历史查看
- ✅ 每日自动重置打卡状态
- ✅ 优雅的UI界面设计

## 安装和运行

### 前置要求

- Node.js (版本 14 或更高)
- NativeScript CLI
- Android SDK和模拟器/真机

### 安装步骤

1. 克隆或下载项目代码
2. 安装项目依赖：
   ```bash
   npm install
   ```

3. 运行应用：
   ```bash
   npm run start
   ```

4. 构建发布版本：
   ```bash
   npm run build
   ```

## 使用说明

### 设置提醒时间

1. 在应用主界面输入开始时间和结束时间
2. 点击"启动提醒"按钮
3. 应用将在后台监控时间

### 打卡流程

1. 当进入设定的时间段时，应用会弹出持久化通知
2. 通知栏无法直接滑动移除
3. 必须点击通知或打开应用
4. 点击"确认已打卡"按钮完成打卡
5. 通知会自动移除

### 功能说明

- **持久化通知**：使用`ongoing: true`参数，确保通知无法被用户直接移除
- **时间检查**：每30秒检查一次当前时间是否在设定范围内
- **自动重置**：每天自动重置打卡状态，确保每日都需要重新打卡
- **备用提醒**：如果通知插件不可用，会使用alert作为备用提醒方式

## 技术架构

- **前端框架**：NativeScript 8.x
- **UI组件**：NativeScript Core UI组件
- **通知系统**：@nativescript/local-notifications插件
- **状态管理**：Observable数据绑定
- **样式系统**：CSS3 + NativeScript主题

## 文件结构

```
clock-in/
├── app-root.js          # 主界面逻辑
├── app-root.xml         # 主界面布局
├── app.css             # 应用样式
├── app.js              # 应用入口
├── package.json         # 项目配置
├── nativescript.config.ts # NativeScript配置
├── webpack.config.js    # Webpack配置
└── App_Resources/       # Android资源文件
    └── Android/
        └── src/main/
            ├── AndroidManifest.xml
            └── res/values/strings.xml
```

## 自定义配置

### 修改提醒时间段

在应用启动时，默认时间段为08:30~08:50，可以在界面中修改。

### 通知设置

通知相关配置在`app-root.js`文件的`showNotification`方法中：

```javascript
LocalNotifications.schedule([{
    id: global.reminderSettings.notificationId,
    title: '打卡提醒',
    body: '请立即打卡！',
    ongoing: true, // 关键：设置为持久化通知
    channel: 'ClockInReminder',
    priority: 'high'
}]);
```

### 权限配置

Android权限在`AndroidManifest.xml`中配置，包括：
- 通知权限
- 开机启动权限
- 精确闹钟权限

## 故障排除

### 通知不显示

1. 检查是否授予了通知权限
2. 确认Android版本支持通知功能
3. 检查通知插件是否正确安装

### 应用无法启动

1. 运行`npm install`重新安装依赖
2. 检查Android SDK配置
3. 确认设备/模拟器已连接

### 时间检查不准确

应用使用系统时间进行检查，确保设备时间设置正确。

## 许可证

MIT License

## 更新日志

### v1.0.0
- 初始版本发布
- 基础打卡提醒功能
- 持久化通知实现
- 打卡记录功能