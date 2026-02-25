"""Battery Monitoring Module - Tracks battery health for laptops"""
try:
    import psutil
    PSUTIL_AVAILABLE = True
except Exception:
    PSUTIL_AVAILABLE = False
    class MockPsutil:
        @staticmethod
        def sensors_battery():
            return None  # Simulate desktop (no battery)
    psutil = MockPsutil()

import platform
from typing import Dict, Optional

if platform.system() == 'Windows':
    try:
        import wmi
        WMI_AVAILABLE = True
    except ImportError:
        WMI_AVAILABLE = False
else:
    WMI_AVAILABLE = False


class BatteryMonitor:
    """Monitor laptop battery health"""
    
    def __init__(self):
        self.w = None
        if WMI_AVAILABLE:
            try:
                self.w = wmi.WMI()
            except Exception:
                pass
    
    def is_battery_present(self) -> bool:
        """Check if system has a battery"""
        battery = psutil.sensors_battery()
        return battery is not None
    
    def get_battery_health(self) -> Optional[Dict]:
        """Get battery health information"""
        if not self.is_battery_present():
            return None
        
        battery = psutil.sensors_battery()
        
        # Get basic battery info
        result = {
            "percent": battery.percent,
            "power_plugged": battery.power_plugged,
            "time_left": battery.secsleft if battery.secsleft != psutil.POWER_TIME_UNLIMITED else None
        }
        
        # Try to get detailed battery info from WMI
        if self.w:
            try:
                for bat in self.w.Win32_Battery():
                    result["design_capacity"] = None
                    result["full_charge_capacity"] = None
                    result["chemistry"] = bat.Chemistry if hasattr(bat, 'Chemistry') else "Unknown"
                    result["status"] = bat.BatteryStatus if hasattr(bat, 'BatteryStatus') else None
            except Exception:
                pass
        
        return result
    
    def get_status(self) -> Dict:
        """Get battery diagnostic status"""
        if not self.is_battery_present():
            return {
                "status": "NOT_APPLICABLE",
                "message": "No Battery Detected",
                "suggestion": "This appears to be a desktop system",
                "metrics": None
            }
        
        health = self.get_battery_health()
        
        if not health:
            return {
                "status": "UNKNOWN",
                "message": "Cannot read battery data",
                "suggestion": None,
                "metrics": None
            }
        
        status = "GREEN"
        message = "Healthy"
        suggestion = None
        
        # Check battery percentage
        if health["percent"] < 20 and not health["power_plugged"]:
            status = "YELLOW"
            message = f"Low Battery ({health['percent']}%)"
            suggestion = "Connect to power soon"
        elif health["percent"] < 10 and not health["power_plugged"]:
            status = "RED"
            message = f"Critical Battery ({health['percent']}%)"
            suggestion = "Connect to power immediately"
        
        # Calculate wear if capacity data available
        wear_percentage = None
        if "design_capacity" in health and "full_charge_capacity" in health:
            if health["design_capacity"] and health["full_charge_capacity"]:
                wear_percentage = (1 - health["full_charge_capacity"] / health["design_capacity"]) * 100
                
                if wear_percentage > 50:
                    status = "RED"
                    message = "Battery Degraded"
                    suggestion = "Consider battery replacement"
                elif wear_percentage > 20:
                    if status == "GREEN":
                        status = "YELLOW"
                    message = "Battery Aging"
                    suggestion = "Battery health declining"
        
        # Format time left
        time_left_str = None
        if health["time_left"]:
            hours = health["time_left"] // 3600
            minutes = (health["time_left"] % 3600) // 60
            time_left_str = f"{hours}h {minutes}m"
        
        return {
            "status": status,
            "message": message,
            "suggestion": suggestion,
            "metrics": {
                "percent": health["percent"],
                "power_plugged": health["power_plugged"],
                "time_left": time_left_str,
                "wear_percentage": round(wear_percentage, 1) if wear_percentage else None,
                "chemistry": health.get("chemistry", "Unknown")
            }
        }
