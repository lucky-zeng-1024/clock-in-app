# 基于预配置的 Android 开发环境
FROM gitpod/workspace-android

# 安装 NativeScript CLI
RUN npm install -g @nativescript/cli

# 设置环境变量
ENV ANDROID_HOME=/home/gitpod/android-sdk
ENV PATH=${PATH}:${ANDROID_HOME}/tools:${ANDROID_HOME}/platform-tools

# 接受 Android SDK 许可证
RUN yes | ${ANDROID_HOME}/tools/bin/sdkmanager --licenses