# System Diagnostics & Hardware Control Application

A modern desktop application for Windows that provides comprehensive hardware diagnostics, real-time monitoring, and limited hardware control capabilities.

![System Diagnostics](https://img.shields.io/badge/Platform-Windows-blue)
![Python](https://img.shields.io/badge/Python-3.8+-green)
![Electron](https://img.shields.io/badge/Electron-27.0-purple)
![React](https://img.shields.io/badge/React-18.2-cyan)

## Features

### 🔍 Hardware Diagnostics
- **CPU** - Temperature, load, throttling detection
- **Fans** - RPM monitoring, failure detection
- **Disks** - SMART data analysis, health assessment
- **RAM** - Usage monitoring, module information
- **Battery** - Health tracking, wear percentage (laptops)
- **USB** - Device enumeration, connection monitoring
- **Keyboard** - Interactive testing tool

### 📊 Real-Time Monitoring
- Live hardware metrics updated every 3 seconds
- Beautiful visualizations and charts
- Color-coded status indicators (🟢 Green / 🟡 Yellow / 🔴 Red)
- Historical data logging

### 🎨 Modern UI
- Glassmorphism design with dark theme
- Smooth animations and transitions
- Responsive layout
- Intuitive navigation

## Screenshots

*Dashboard with system health overview*
*CPU detail page with temperature monitoring*
*Interactive keyboard tester*

## Installation

### Prerequisites

- **Windows 10/11** (primary support)
- **Python 3.8+**
- **Node.js 16+**
- **Administrator privileges** (for full diagnostics)

### Backend Setup

1. Navigate to backend directory:
```powershell
cd backend
```

2. Create virtual environment:
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:
```powershell
pip install -r requirements.txt
```

4. Start backend server:
```powershell
python src/api/main.py
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```powershell
cd frontend
```

2. Install dependencies:
```powershell
npm install
```

3. Start development server:
```powershell
npm run dev
```

4. In another terminal, start Electron:
```powershell
npm start
```

## Usage

1. **Start the backend** - Run the Python API server
2. **Start the frontend** - Launch the Electron application
3. **View dashboard** - See real-time hardware status
4. **Click components** - View detailed diagnostics
5. **Test keyboard** - Use the interactive keyboard tester

## Architecture

```
┌─────────────────────────────────────┐
│     Frontend (Electron + React)     │
│  - Dashboard                        │
│  - Detail Pages                     │
│  - Keyboard Tester                  │
└─────────────────────────────────────┘
              ↕ REST API
┌─────────────────────────────────────┐
│     Backend (Python + FastAPI)      │
│  - Hardware Monitors                │
│  - Diagnostic Logic                 │
│  - Alert System                     │
└─────────────────────────────────────┘
              ↕
┌─────────────────────────────────────┐
│      OS Integration Layer           │
│  Windows: WMI, ACPI, Vendor SDKs    │
│  Linux: /sys, /proc, lm-sensors     │
└─────────────────────────────────────┘
```

## Technology Stack

### Backend
- **FastAPI** - REST API framework
- **psutil** - Cross-platform system monitoring
- **WMI** - Windows Management Instrumentation
- **pySMART** - SMART disk data

### Frontend
- **Electron** - Desktop framework
- **React** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Recharts** - Data visualization

## Limitations

### What This Application CAN Do
✅ Diagnose hardware issues by reading sensor data  
✅ Monitor hardware health in real-time  
✅ Alert you to potential problems  
✅ Log historical data for analysis  
✅ Suggest fixes and maintenance actions  

### What This Application CANNOT Do
❌ Physically repair hardware  
❌ Override safety limits set by manufacturer  
❌ Access hardware without OS permission  
❌ Guarantee control on all systems (vendor-dependent)  
❌ Prevent hardware failure (only detect and warn)  

### System-Specific Limitations
- **Fan Control** - Requires motherboard/laptop firmware support
- **SMART Data** - Requires administrator privileges
- **Battery Monitoring** - Only works on laptops
- **Keyboard Backlight** - Vendor-specific support

## Development Roadmap

### Phase 1: Diagnostics (✅ Complete)
- [x] CPU, Fan, Disk, RAM, Battery, USB monitoring
- [x] Keyboard testing tool
- [x] Modern UI dashboard

### Phase 2: Real-Time Monitoring (Planned)
- [ ] Live charts and graphs
- [ ] Alert notifications
- [ ] Historical data logging

### Phase 3: Hardware Control (Planned)
- [ ] Power profile switching
- [ ] Fan curve adjustment (where supported)
- [ ] Keyboard backlight control

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting pull requests.

## License

MIT License - See LICENSE file for details

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## Acknowledgments

- LibreHardwareMonitor for Windows sensor access
- psutil for cross-platform system monitoring
- FastAPI for the excellent API framework
- React and Electron communities

---

**⚠️ Important**: This application requires administrator privileges for full diagnostics. Some features may not work without elevated permissions.

**🔒 Security**: This application operates in user-mode and respects OS security boundaries. No kernel drivers are installed.
