# System Diagnostics Application - Backend

## Setup

1. Create a virtual environment:
```powershell
python -m venv venv
```

2. Activate the virtual environment:
```powershell
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:
```powershell
pip install -r requirements.txt
```

## Running the Backend

```powershell
cd src/api
python main.py
```

Or using uvicorn directly:
```powershell
uvicorn src.api.main:app --reload --host 0.0.0.0 --port 8000
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Endpoints

- `GET /api/health` - Health check
- `GET /api/diagnostics/all` - All diagnostics
- `GET /api/diagnostics/cpu` - CPU status
- `GET /api/diagnostics/fan` - Fan status
- `GET /api/diagnostics/disk` - Disk health
- `GET /api/diagnostics/ram` - RAM status
- `GET /api/diagnostics/battery` - Battery health
- `GET /api/diagnostics/usb` - USB devices
- `GET /api/diagnostics/keyboard` - Keyboard test status

## Notes

- Some features require administrator privileges (SMART data, detailed WMI)
- Fan monitoring requires LibreHardwareMonitor or OpenHardwareMonitor on Windows
- Battery monitoring only works on laptops
