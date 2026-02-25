"""FastAPI Backend Service for System Diagnostics"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Optional
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from monitors.cpu_monitor import CPUMonitor
from monitors.fan_monitor import FanMonitor
from monitors.disk_monitor import DiskMonitor
from monitors.ram_monitor import RAMMonitor
from monitors.battery_monitor import BatteryMonitor
from monitors.usb_monitor import USBMonitor
from monitors.keyboard_monitor import KeyboardMonitor
from monitors.fan_controller import fan_controller
from utils.data_logger import data_logger
from utils.system_detector import system_detector
from utils.nbfc_controller import nbfc_controller

# Initialize FastAPI app
app = FastAPI(
    title="System Diagnostics API",
    description="Hardware monitoring and diagnostics API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize monitors
cpu_monitor = CPUMonitor()
fan_monitor = FanMonitor()
disk_monitor = DiskMonitor()
ram_monitor = RAMMonitor()
battery_monitor = BatteryMonitor()
usb_monitor = USBMonitor()
keyboard_monitor = KeyboardMonitor()


# Pydantic models
class KeyPressEvent(BaseModel):
    key_code: str

class FanControlRequest(BaseModel):
    fan_name: str
    enabled: bool

class FanSpeedRequest(BaseModel):
    fan_name: str
    rpm: int

class NBFCSpeedRequest(BaseModel):
    speed_percent: int

class NBFCConfigRequest(BaseModel):
    config_name: str


# Health check endpoint
@app.get("/api/health")
async def health_check():
    """API health check"""
    return {"status": "ok", "message": "System Diagnostics API is running"}


# CPU endpoints
@app.get("/api/diagnostics/cpu")
async def get_cpu_diagnostics():
    """Get CPU diagnostic status"""
    try:
        return cpu_monitor.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/diagnostics/cpu/info")
async def get_cpu_info():
    """Get CPU hardware information"""
    try:
        return cpu_monitor.get_info()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Fan endpoints
@app.get("/api/diagnostics/fan")
async def get_fan_diagnostics():
    """Get fan diagnostic status"""
    try:
        return fan_monitor.diagnose_fans()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Fan control endpoints
@app.post("/api/fan/control")
async def control_fan(request: FanControlRequest):
    """Toggle fan on/off (simulated)"""
    try:
        result = fan_controller.set_fan_state(request.fan_name, request.enabled)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/fan/speed")
async def set_fan_speed(request: FanSpeedRequest):
    """Set fan speed (simulated)"""
    try:
        result = fan_controller.set_fan_speed(request.fan_name, request.rpm)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/fan/states")
async def get_fan_states():
    """Get all fan control states"""
    try:
        return fan_controller.get_all_fan_states()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/fan/reset")
async def reset_fans():
    """Reset all fans to default state"""
    try:
        return fan_controller.reset_all_fans()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Disk endpoints
@app.get("/api/diagnostics/disk")
async def get_disk_diagnostics():
    """Get disk health status"""
    try:
        return disk_monitor.get_all_disks_health()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# RAM endpoints
@app.get("/api/diagnostics/ram")
async def get_ram_diagnostics():
    """Get RAM diagnostic status"""
    try:
        return ram_monitor.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Battery endpoints
@app.get("/api/diagnostics/battery")
async def get_battery_diagnostics():
    """Get battery health status"""
    try:
        return battery_monitor.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# USB endpoints
@app.get("/api/diagnostics/usb")
async def get_usb_diagnostics():
    """Get USB device status"""
    try:
        return usb_monitor.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Keyboard endpoints
@app.get("/api/diagnostics/keyboard")
async def get_keyboard_diagnostics():
    """Get keyboard test status"""
    try:
        return keyboard_monitor.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/keyboard/layout")
async def get_keyboard_layout():
    """Get keyboard layout for testing"""
    try:
        return {"layout": keyboard_monitor.get_keyboard_layout()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/keyboard/test")
async def log_key_press(event: KeyPressEvent):
    """Log a key press during testing"""
    try:
        keyboard_monitor.log_key_press(event.key_code)
        return {"success": True, "results": keyboard_monitor.get_test_results()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/keyboard/reset")
async def reset_keyboard_test():
    """Reset keyboard test"""
    try:
        keyboard_monitor.reset_test()
        return {"success": True, "message": "Test reset"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Combined diagnostics endpoint
@app.get("/api/diagnostics/all")
async def get_all_diagnostics():
    """Get all diagnostic information"""
    try:
        return {
            "cpu": cpu_monitor.get_status(),
            "fan": fan_monitor.diagnose_fans(),
            "disk": disk_monitor.get_all_disks_health(),
            "ram": ram_monitor.get_status(),
            "battery": battery_monitor.get_status(),
            "usb": usb_monitor.get_status(),
            "keyboard": keyboard_monitor.get_status()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# System information endpoint
@app.get("/api/system/info")
async def get_system_info():
    """Get general system information"""
    try:
        import platform
        return {
            "os": platform.system(),
            "os_version": platform.version(),
            "machine": platform.machine(),
            "processor": platform.processor(),
            "cpu_info": cpu_monitor.get_info()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Historical data endpoints
@app.get("/api/history/cpu")
async def get_cpu_history():
    """Get CPU historical data"""
    try:
        # Log current data
        cpu_data = cpu_monitor.get_status()
        if "metrics" in cpu_data and "temperature" in cpu_data["metrics"]:
            data_logger.log_cpu_data(
                cpu_data["metrics"]["temperature"],
                cpu_data["metrics"]["load"]
            )
        return {"data": data_logger.get_cpu_history()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/history/fan")
async def get_fan_history():
    """Get fan historical data"""
    try:
        # Log current data
        fan_data = fan_monitor.diagnose_fans()
        if "fans" in fan_data:
            data_logger.log_fan_data(fan_data["fans"])
        return {"data": data_logger.get_fan_history()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/history/ram")
async def get_ram_history():
    """Get RAM historical data"""
    try:
        # Log current data
        ram_data = ram_monitor.get_status()
        if "metrics" in ram_data:
            data_logger.log_ram_data(
                ram_data["metrics"]["percent"],
                ram_data["metrics"]["used_gb"]
            )
        return {"data": data_logger.get_ram_history()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/history/clear")
async def clear_history():
    """Clear all historical data"""
    try:
        data_logger.clear_all()
        return {"success": True, "message": "Historical data cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# System Detection endpoints
@app.get("/api/system/detect")
async def detect_system():
    """Auto-detect laptop/PC brand, model, and hardware components"""
    try:
        return system_detector.get_complete_system_info()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/system/manufacturer")
async def get_manufacturer():
    """Get system manufacturer"""
    try:
        return {"manufacturer": system_detector.get_manufacturer()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/system/model")
async def get_model():
    """Get system model"""
    try:
        return {"model": system_detector.get_model()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# NBFC (Real Fan Control) endpoints
@app.get("/api/nbfc/status")
async def get_nbfc_status():
    """Get NBFC service status"""
    try:
        return nbfc_controller.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/nbfc/speed")
async def set_nbfc_speed(request: NBFCSpeedRequest):
    """Set real fan speed via NBFC (0-100%)"""
    try:
        result = nbfc_controller.set_fan_speed(request.speed_percent)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/nbfc/auto")
async def set_nbfc_auto():
    """Enable NBFC automatic fan control"""
    try:
        result = nbfc_controller.set_auto_mode()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/nbfc/configs")
async def get_nbfc_configs():
    """Get available NBFC configurations"""
    try:
        configs = nbfc_controller.get_config_list()
        return {"configs": configs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/nbfc/config")
async def apply_nbfc_config(request: NBFCConfigRequest):
    """Apply NBFC configuration"""
    try:
        result = nbfc_controller.apply_config(request.config_name)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/nbfc/recommend")
async def recommend_nbfc_config():
    """Recommend NBFC configuration based on detected system"""
    try:
        manufacturer = system_detector.get_manufacturer()
        model = system_detector.get_model()
        recommended = nbfc_controller.recommend_config(manufacturer, model)
        
        return {
            "manufacturer": manufacturer,
            "model": model,
            "recommended_config": recommended,
            "message": f"Recommended configuration for {manufacturer} {model}" if recommended else "No matching configuration found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
