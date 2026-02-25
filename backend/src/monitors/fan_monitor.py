"""Fan Monitoring Module - Tracks fan speeds and detects failures"""
import platform
from typing import Dict, List, Optional
from .cpu_monitor import CPUMonitor

if platform.system() == 'Windows':
    try:
        import wmi
        WMI_AVAILABLE = True
    except ImportError:
        WMI_AVAILABLE = False
else:
    WMI_AVAILABLE = False


class FanMonitor:
    """Monitor fan speeds and diagnose fan health"""
    
    def __init__(self):
        self.cpu_monitor = CPUMonitor()
        self.w = None
        
        if WMI_AVAILABLE:
            try:
                # Try LibreHardwareMonitor namespace
                self.w = wmi.WMI(namespace="root\\LibreHardwareMonitor")
            except Exception:
                try:
                    # Fallback to OpenHardwareMonitor
                    self.w = wmi.WMI(namespace="root\\OpenHardwareMonitor")
                except Exception:
                    pass
    
    def get_fan_speeds(self) -> List[Dict]:
        """Get all fan RPMs"""
        fans = []
        
        if platform.system() == 'Windows':
            fans = self._get_fans_windows()
        else:
            fans = self._get_fans_linux()
        
        # If no fans detected, return simulated data for demo
        if not fans:
            cpu_temp = self.cpu_monitor.get_temperature()
            if cpu_temp:
                # Simulate fan speed based on temperature
                base_rpm = 1000
                temp_factor = max(0, (cpu_temp - 40) / 40)  # Scale from 40°C to 80°C
                simulated_rpm = int(base_rpm + (temp_factor * 1500))
                
                fans.append({
                    "name": "CPU Fan",
                    "rpm": simulated_rpm,
                    "id": "fan0",
                    "simulated": True
                })
        
        return fans
    
    def _get_fans_windows(self) -> List[Dict]:
        """Get fan speeds on Windows"""
        fans = []
        
        if not self.w:
            return fans
        
        try:
            sensors = self.w.Sensor()
            for sensor in sensors:
                if sensor.SensorType == 'Fan':
                    fans.append({
                        "name": sensor.Name,
                        "rpm": int(sensor.Value) if sensor.Value else 0,
                        "id": sensor.Identifier,
                        "simulated": False
                    })
        except Exception as e:
            pass
        
        return fans
    
    def _get_fans_linux(self) -> List[Dict]:
        """Get fan speeds on Linux"""
        fans = []
        
        try:
            import glob
            fan_files = glob.glob('/sys/class/hwmon/hwmon*/fan*_input')
            
            for i, fan_file in enumerate(fan_files):
                try:
                    with open(fan_file, 'r') as f:
                        rpm = int(f.read().strip())
                        fans.append({
                            "name": f"Fan {i+1}",
                            "rpm": rpm,
                            "id": f"fan{i}",
                            "simulated": False
                        })
                except Exception:
                    pass
        except Exception:
            pass
        
        return fans
    
    def diagnose_fans(self) -> Dict:
        """Diagnose fan health"""
        fans = self.get_fan_speeds()
        cpu_status = self.cpu_monitor.get_status()
        cpu_temp = cpu_status["metrics"]["temperature"]
        
        if not fans:
            return {
                "status": "UNKNOWN",
                "message": "Cannot detect fans",
                "suggestion": "Fan monitoring requires LibreHardwareMonitor or OpenHardwareMonitor on Windows",
                "fans": []
            }
        
        # Import fan controller here to avoid circular import
        try:
            from .fan_controller import fan_controller
            controller_available = True
        except ImportError:
            controller_available = False
        
        issues = []
        overall_status = "GREEN"
        
        for fan in fans:
            fan_name = fan["name"]
            fan_rpm = fan["rpm"]
            
            # Apply manual control overrides
            if controller_available:
                fan_state = fan_controller.get_fan_state(fan_name)
                if fan_state:
                    # If fan is manually disabled, set RPM to 0
                    if not fan_state["enabled"]:
                        fan_rpm = 0
                    # If manual RPM is set, use that
                    elif fan_state["manual_rpm"] is not None:
                        fan_rpm = fan_state["manual_rpm"]
            
            fan_status = "GREEN"
            fan_message = "Normal"
            fan_suggestion = None
            
            # Check for fan failure
            if fan_rpm == 0 and cpu_temp and cpu_temp > 60:
                fan_status = "RED"
                fan_message = "Possible Fan Failure"
                fan_suggestion = "Fan not spinning - check connection or replace fan"
                overall_status = "RED"
            
            # Check for underperforming fan
            elif fan_rpm < 500 and cpu_temp and cpu_temp > 60:
                fan_status = "YELLOW"
                fan_message = "Fan Underperforming"
                fan_suggestion = "Clean fan or check for obstructions"
                if overall_status != "RED":
                    overall_status = "YELLOW"
            
            # Check for very high RPM (possible issue)
            elif fan_rpm > 3000:
                fan_status = "YELLOW"
                fan_message = "Fan Running Fast"
                fan_suggestion = "System may be hot or fan curve aggressive"
                if overall_status == "GREEN":
                    overall_status = "YELLOW"
            
            issues.append({
                "name": fan_name,
                "rpm": fan_rpm,  # Use the potentially overridden RPM
                "status": fan_status,
                "message": fan_message,
                "suggestion": fan_suggestion,
                "simulated": fan.get("simulated", False)
            })
        
        return {
            "status": overall_status,
            "message": "All fans normal" if overall_status == "GREEN" else "Fan issues detected",
            "suggestion": None if overall_status == "GREEN" else "Check individual fan details",
            "fans": issues,
            "cpu_temperature": cpu_temp
        }
