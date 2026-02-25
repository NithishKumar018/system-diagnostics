"""USB Device Monitoring Module - Tracks USB devices and connection health"""
import platform
from typing import Dict, List

if platform.system() == 'Windows':
    try:
        import wmi
        WMI_AVAILABLE = True
    except ImportError:
        WMI_AVAILABLE = False
else:
    WMI_AVAILABLE = False


class USBMonitor:
    """Monitor USB devices and connection health"""
    
    def __init__(self):
        self.w = None
        if WMI_AVAILABLE:
            try:
                self.w = wmi.WMI()
            except Exception:
                pass
    
    def get_usb_devices(self) -> List[Dict]:
        """Get list of all USB devices"""
        devices = []
        
        if platform.system() == 'Windows':
            devices = self._get_usb_windows()
        else:
            devices = self._get_usb_linux()
        
        return devices
    
    def _get_usb_windows(self) -> List[Dict]:
        """Get USB devices on Windows"""
        devices = []
        
        if not self.w:
            return devices
        
        try:
            # Query USB devices
            for usb in self.w.Win32_USBHub():
                devices.append({
                    "name": usb.Name if usb.Name else "Unknown USB Device",
                    "device_id": usb.DeviceID if usb.DeviceID else "Unknown",
                    "status": usb.Status if usb.Status else "Unknown",
                    "description": usb.Description if usb.Description else ""
                })
        except Exception:
            pass
        
        return devices
    
    def _get_usb_linux(self) -> List[Dict]:
        """Get USB devices on Linux"""
        devices = []
        
        try:
            import subprocess
            result = subprocess.run(['lsusb'], capture_output=True, text=True)
            
            for line in result.stdout.split('\n'):
                if line.strip():
                    devices.append({
                        "name": line.strip(),
                        "device_id": line.split(':')[0] if ':' in line else "Unknown",
                        "status": "OK",
                        "description": line
                    })
        except Exception:
            pass
        
        return devices
    
    def get_status(self) -> Dict:
        """Get USB diagnostic status"""
        devices = self.get_usb_devices()
        
        status = "GREEN"
        message = f"{len(devices)} USB devices connected"
        suggestion = None
        
        # Check for devices with issues
        problem_devices = [d for d in devices if d.get("status") != "OK" and d.get("status") != "Unknown"]
        
        if problem_devices:
            status = "YELLOW"
            message = f"{len(problem_devices)} USB device(s) with issues"
            suggestion = "Check device connections or drivers"
        
        return {
            "status": status,
            "message": message,
            "suggestion": suggestion,
            "metrics": {
                "total_devices": len(devices),
                "problem_devices": len(problem_devices)
            },
            "devices": devices[:10]  # Limit to first 10 for display
        }
