const { Observable, Utils, Frame } = require('@nativescript/core');

// 检查本地通知插件是否可用
let LocalNotifications;
try {
    LocalNotifications = require('@nativescript/local-notifications');
} catch (error) {
    console.log('Local notifications plugin not available:', error);
    LocalNotifications = null;
}

// 创建视图模型
function createViewModel() {
    const viewModel = new Observable();
    
    // 初始化数据绑定属性
    viewModel.set('startTime', global.reminderSettings.startTime);
    viewModel.set('endTime', global.reminderSettings.endTime);
    viewModel.set('isReminderActive', global.reminderSettings.isActive);
    viewModel.set('canClockIn', false);
    viewModel.set('reminderStatusText', '提醒未启动');
    viewModel.set('currentTimeText', '');
    viewModel.set('clockInHistory', []);
    
    // 时间检查定时器
    let timeCheckInterval;
    
    // 检查当前是否在提醒时间段内
    viewModel.checkTimeRange = function() {
        if (!viewModel.get('isReminderActive')) return false;
        
        const now = new Date();
        const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                           now.getMinutes().toString().padStart(2, '0');
        
        const startTime = viewModel.get('startTime');
        const endTime = viewModel.get('endTime');
        
        viewModel.set('currentTimeText', '当前时间: ' + currentTime);
        
        // 检查是否在时间段内
        const isInRange = currentTime >= startTime && currentTime <= endTime;
        viewModel.set('canClockIn', isInRange && !global.clockInStatus.hasClockedIn);
        
        if (isInRange && !global.clockInStatus.hasClockedIn) {
            viewModel.set('reminderStatusText', '请立即打卡！');
            // 显示通知
            viewModel.showNotification();
        } else if (global.clockInStatus.hasClockedIn) {
            viewModel.set('reminderStatusText', '今日已打卡');
        } else {
            viewModel.set('reminderStatusText', '等待提醒时段');
        }
        
        return isInRange;
    };
    
    // 显示持久化通知
    viewModel.showNotification = function() {
        if (LocalNotifications) {
            LocalNotifications.requestPermission().then(() => {
                LocalNotifications.schedule([{
                    id: global.reminderSettings.notificationId,
                    title: '打卡提醒',
                    body: '请立即打卡！时间: ' + viewModel.get('startTime') + ' - ' + viewModel.get('endTime'),
                    ongoing: true, // 持久化通知，无法直接移除
                    channel: 'ClockInReminder',
                    priority: 'high',
                    forceShowWhenInForeground: true,
                    badge: 1,
                    at: new Date(new Date().getTime() + 1000), // 立即显示
                    actions: [
                        {
                            id: 'clock-in',
                            type: 'button',
                            title: '确认打卡',
                            launch: false
                        }
                    ]
                }]).then(() => {
                    console.log('Notification scheduled');
                }).catch(error => {
                    console.log('Notification error:', error);
                });
            });
        } else {
            // 备用方案：使用alert提醒
            alert({
                title: '打卡提醒',
                message: '请立即打卡！时间: ' + viewModel.get('startTime') + ' - ' + viewModel.get('endTime'),
                okButtonText: '确定'
            });
        }
    };
    
    // 移除通知
    viewModel.removeNotification = function() {
        if (LocalNotifications) {
            LocalNotifications.cancel(global.reminderSettings.notificationId).then(() => {
                console.log('Notification removed');
            });
        }
    };
    
    // 打卡确认处理
    viewModel.onClockInTap = function() {
        const now = new Date();
        const clockInTime = now.toLocaleString('zh-CN');
        
        // 更新打卡状态
        global.clockInStatus.hasClockedIn = true;
        global.clockInStatus.lastClockInTime = now;
        
        // 添加到历史记录
        const history = viewModel.get('clockInHistory');
        history.unshift('打卡时间: ' + clockInTime);
        viewModel.set('clockInHistory', history);
        
        // 移除通知
        viewModel.removeNotification();
        
        // 更新UI状态
        viewModel.set('canClockIn', false);
        viewModel.set('reminderStatusText', '今日已打卡');
        
        // 显示确认消息
        alert({
            title: '打卡成功',
            message: '打卡时间: ' + clockInTime,
            okButtonText: '确定'
        });
    };
    
    // 切换提醒状态
    viewModel.onToggleReminderTap = function() {
        const isActive = viewModel.get('isReminderActive');
        
        if (isActive) {
            // 停止提醒
            clearInterval(timeCheckInterval);
            viewModel.removeNotification();
            viewModel.set('isReminderActive', false);
            viewModel.set('reminderStatusText', '提醒已停止');
            global.reminderSettings.isActive = false;
        } else {
            // 启动提醒
            global.reminderSettings.startTime = viewModel.get('startTime');
            global.reminderSettings.endTime = viewModel.get('endTime');
            global.reminderSettings.isActive = true;
            
            // 重置打卡状态（新的一天开始）
            const now = new Date();
            const today = now.toDateString();
            if (global.clockInStatus.lastClockInTime) {
                const lastDate = new Date(global.clockInStatus.lastClockInTime).toDateString();
                if (today !== lastDate) {
                    global.clockInStatus.hasClockedIn = false;
                }
            }
            
            viewModel.set('isReminderActive', true);
            
            // 开始时间检查
            timeCheckInterval = setInterval(() => {
                viewModel.checkTimeRange();
            }, 30000); // 每30秒检查一次
            
            // 立即检查一次
            viewModel.checkTimeRange();
        }
    };
    
    // 设置按钮点击
    viewModel.onSettingsTap = function() {
        // 可以跳转到详细设置页面
        alert({
            title: '设置',
            message: '当前版本: 1.0.0\\n提醒时间段: ' + viewModel.get('startTime') + ' - ' + viewModel.get('endTime'),
            okButtonText: '确定'
        });
    };
    
    return viewModel;
}

// 页面导航事件处理
function onNavigatingTo(args) {
    const page = args.object;
    page.bindingContext = createViewModel();
}

// 导出函数供XML绑定
module.exports = {
    onNavigatingTo: onNavigatingTo,
    onClockInTap: function(args) {
        const page = args.object.page;
        const viewModel = page.bindingContext;
        viewModel.onClockInTap();
    },
    onToggleReminderTap: function(args) {
        const page = args.object.page;
        const viewModel = page.bindingContext;
        viewModel.onToggleReminderTap();
    },
    onSettingsTap: function(args) {
        const page = args.object.page;
        const viewModel = page.bindingContext;
        viewModel.onSettingsTap();
    }
};