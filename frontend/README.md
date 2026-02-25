# System Diagnostics - Frontend

Modern desktop application for system hardware monitoring and diagnostics.

## Features

- 🖥️ **CPU Monitoring** - Temperature, load, throttling detection
- 🌀 **Fan Diagnostics** - RPM monitoring, failure detection
- 💾 **Disk Health** - SMART data, storage usage
- 🧠 **RAM Status** - Memory usage, module information
- 🔋 **Battery Health** - Charge level, wear percentage (laptops)
- 🔌 **USB Devices** - Connected device monitoring
- ⌨️ **Keyboard Tester** - Interactive key testing tool

## Setup

### Prerequisites

- Node.js 16+ and npm
- Backend server running on port 8000

### Installation

1. Install dependencies:
```powershell
npm install
```

2. Start development server:
```powershell
npm run dev
```

3. In another terminal, start Electron:
```powershell
npm start
```

## Building for Production

```powershell
npm run build
```

## Technology Stack

- **Electron** - Desktop framework
- **React** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **React Router** - Navigation
- **Axios** - API client

## Project Structure

```
frontend/
├── src/
│   ├── components/      # React components
│   │   ├── Dashboard.jsx
│   │   ├── StatusCard.jsx
│   │   ├── CPUDetail.jsx
│   │   ├── FanDetail.jsx
│   │   ├── DiskDetail.jsx
│   │   ├── RAMDetail.jsx
│   │   ├── BatteryDetail.jsx
│   │   ├── USBDetail.jsx
│   │   └── KeyboardTester.jsx
│   ├── services/        # API service
│   │   └── api.js
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── main.js              # Electron main process
├── package.json
└── vite.config.js
```

## Notes

- The frontend expects the backend to be running on `http://localhost:8000`
- Real-time updates every 3 seconds
- Modern glassmorphism UI with dark theme
- Responsive design with TailwindCSS
