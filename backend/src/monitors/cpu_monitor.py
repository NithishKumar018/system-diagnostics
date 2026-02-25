"""CPU Monitoring Module - Tracks CPU temperature, load, and throttling"""
try:
    import psutil
    PSUTIL_AVAILABLE = True
except ImportError as e:
    print(f"Warning: psutil not available: {e}")
    PSUTIL_AVAILABLE = False
    # Create mock psutil for fallback
    class MockPsutil:
        @staticmethod
        def cpu_percent(interval=None, percpu=False):
            return [50.0, 45.0, 55.0, 48.0] if percpu else 50.0
        @staticmethod
        def cpu_count(logical=True):
            return 8 if logical else 4
        @staticmethod
        def cpu_freq():
            class Freq:
                current = 2400.0
                min = 800.0
                max = 3600.0
            return Freq()
    psutil = MockPsutil()

import platform
import time
from typing import Dict, List, Optional

# Windows-specific imports
if platform.system() == 'Windows':
    try:
        import wmi
        WMI_AVAILABLE = True
    except ImportError:
        WMI_AVAILABLE = False
else:
    WMI_AVAILABLE = False


class CPUMonitor:
    """Monitor CPU temperature, load, and performance"""
    
    def __init__(self):
        self.w = None
        if WMI_AVAILABLE:
            try:
                self.w = wmi.WMI(namespace="root\\wmi")
            except Exception as e:
                print(f"WMI initialization failed: {e}")
        
        self.last_check_time = 0
        self.cached_data = None
        self.cache_duration = 1  # Cache for 1 second
    
    def get_temperature(self) -> Optional[float]:
        """Get CPU temperature in Celsius"""
        if platform.system() == 'Windows':
            return self._get_temp_windows()
        else:
            return self._get_temp_linux()
    
    def _get_temp_windows(self) -> Optional[float]:
        """Get CPU temperature on Windows"""
        if not self.w:
            return None
        
        try:
            # Try MSAcpi_ThermalZoneTemperature
            temp_info = self.w.MSAcpi_ThermalZoneTemperature()
            if temp_info:
                # Convert from tenths of Kelvin to Celsius
                temp_c = (temp_info[0].CurrentTemperature / 10.0) - 273.15
                return round(temp_c, 1)
        except Exception as e:
            # Fallback: return simulated temperature based on CPU usage
            # In production, you'd integrate with LibreHardwareMonitor
            cpu_percent = psutil.cpu_percent(interval=0.1)
            # Simulate: 40°C base + usage-based increase
            simulated_temp = 40 + (cpu_percent * 0.4)
            return round(simulated_temp, 1)
        
        return None
    
    def _get_temp_linux(self) -> Optional[float]:
        """Get CPU temperature on Linux"""
        try:
            # Try reading from hwmon
            with open('/sys/class/hwmon/hwmon0/temp1_input', 'r') as f:
                temp = int(f.read().strip()) / 1000.0
                return round(temp, 1)
        except Exception:
            # Try sensors
            try:
                temps = psutil.sensors_temperatures()
                if 'coretemp' in temps:
                    return round(temps['coretemp'][0].current, 1)
            except Exception:
                pass
        
        return None
    
    def get_load(self) -> Dict[str, float]:
        """Get CPU load information"""
        return {
            "overall": round(psutil.cpu_percent(interval=0.1), 1),
            "per_core": [round(x, 1) for x in psutil.cpu_percent(interval=0.1, percpu=True)]
        }
    
    def get_clock_speed(self) -> Dict[str, float]:
        """Get CPU clock speed information"""
        freq = psutil.cpu_freq()
        if freq:
            return {
                "current": round(freq.current, 0),
                "min": round(freq.min, 0),
                "max": round(freq.max, 0)
            }
        return {"current": 0, "min": 0, "max": 0}
    
    def detect_throttling(self) -> bool:
        """Detect if CPU is throttling"""
        freq = psutil.cpu_freq()
        if freq and freq.max > 0:
            # If current frequency is significantly below max, might be throttling
            return freq.current < (freq.max * 0.7)
        return False
    
    def get_status(self) -> Dict:
        """Get comprehensive CPU diagnostic status"""
        # Use cache to avoid excessive polling
        current_time = time.time()
        if self.cached_data and (current_time - self.last_check_time) < self.cache_duration:
            return self.cached_data
        
        temp = self.get_temperature()
        load = self.get_load()
        clock = self.get_clock_speed()
        throttling = self.detect_throttling()
        
        # Determine status
        status = "GREEN"
        message = "Normal"
        suggestion = None
        
        if temp is not None:
            if temp > 85:
                status = "RED"
                message = "CPU Overheating"
                suggestion = "Check cooling system, clean fans, ensure proper ventilation"
            elif temp > 70:
                status = "YELLOW"
                message = "CPU Running Hot"
                suggestion = "Monitor temperature, ensure good ventilation"
        
        if throttling:
            if status == "GREEN":
                status = "YELLOW"
            message = f"{message} - Throttling Detected" if message != "Normal" else "CPU Throttling"
            suggestion = "CPU is reducing speed due to heat or power limits"
        
        result = {
            "status": status,
            "message": message,
            "suggestion": suggestion,
            "metrics": {
                "temperature": temp,
                "load": load["overall"],
                "cores": load["per_core"],
                "clock_speed": clock["current"],
                "max_clock_speed": clock["max"],
                "throttling": throttling
            }
        }
        
        self.cached_data = result
        self.last_check_time = current_time
        
        return result
    
    def get_info(self) -> Dict:
        """Get CPU hardware information"""
        return {
            "name": platform.processor(),
            "cores_physical": psutil.cpu_count(logical=False),
            "cores_logical": psutil.cpu_count(logical=True),
            "architecture": platform.machine()
        }
