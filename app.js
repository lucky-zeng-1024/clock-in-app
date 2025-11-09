const application = require('@nativescript/core/application');

application.run({ moduleName: 'app-root' });

// 全局变量存储提醒设置
global.reminderSettings = {
    startTime: "08:30",
    endTime: "08:50",
    isActive: false,
    notificationId: 1001
};

// 全局变量存储打卡状态
global.clockInStatus = {
    hasClockedIn: false,
    lastClockInTime: null
};