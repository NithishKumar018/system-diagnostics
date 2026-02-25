import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

export const diagnosticsAPI = {
    // Health check
    healthCheck: () => api.get('/health'),

    // Get all diagnostics
    getAllDiagnostics: () => api.get('/diagnostics/all'),

    // Individual diagnostics
    getCPU: () => api.get('/diagnostics/cpu'),
    getFan: () => api.get('/diagnostics/fan'),
    getDisk: () => api.get('/diagnostics/disk'),
    getRAM: () => api.get('/diagnostics/ram'),
    getBattery: () => api.get('/diagnostics/battery'),
    getUSB: () => api.get('/diagnostics/usb'),
    getKeyboard: () => api.get('/diagnostics/keyboard'),

    // CPU info
    getCPUInfo: () => api.get('/diagnostics/cpu/info'),

    // System info
    getSystemInfo: () => api.get('/system/info'),

    // Keyboard testing
    getKeyboardLayout: () => api.get('/keyboard/layout'),
    logKeyPress: (keyCode) => api.post('/keyboard/test', { key_code: keyCode }),
    resetKeyboardTest: () => api.post('/keyboard/reset'),

    // Fan control
    controlFan: (fanName, enabled) => api.post('/fan/control', { fan_name: fanName, enabled }),
    setFanSpeed: (fanName, rpm) => api.post('/fan/speed', { fan_name: fanName, rpm }),
    getFanStates: () => api.get('/fan/states'),
    resetFans: () => api.post('/fan/reset'),

    // Historical data
    getCPUHistory: () => api.get('/history/cpu'),
    getFanHistory: () => api.get('/history/fan'),
    getRAMHistory: () => api.get('/history/ram'),
    clearHistory: () => api.post('/history/clear'),

    // System Detection
    detectSystem: () => api.get('/system/detect'),
    getManufacturer: () => api.get('/system/manufacturer'),
    getModel: () => api.get('/system/model'),

    // NBFC (Real Fan Control)
    getNBFCStatus: () => api.get('/nbfc/status'),
    setNBFCSpeed: (speedPercent) => api.post('/nbfc/speed', { speed_percent: speedPercent }),
    setNBFCAuto: () => api.post('/nbfc/auto'),
    getNBFCConfigs: () => api.get('/nbfc/configs'),
    applyNBFCConfig: (configName) => api.post('/nbfc/config', { config_name: configName }),
    recommendNBFCConfig: () => api.get('/nbfc/recommend'),
};

export default api;
