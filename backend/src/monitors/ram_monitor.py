"""RAM Monitoring Module - Tracks memory usage and detects issues"""
try:
    import psutil
    PSUTIL_AVAILABLE = True
except Exception:
    PSUTIL_AVAILABLE = False
    class MockPsutil:
        @staticmethod
        def virtual_memory():
            class Mem:
                total = 16 * 1024**3
                available = 8 * 1024**3
                used = 8 * 1024**3
                percent = 50.0
            return Mem()
        @staticmethod
        def swap_memory():
            class Swap:
                total = 4 * 1024**3
                used = 1 * 1024**3
                percent = 25.0
            return Swap()
    psutil = MockPsutil()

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


class RAMMonitor:
    """Monitor RAM usage and health"""
    
    def __init__(self):
        self.w = None
        if WMI_AVAILABLE:
            try:
                self.w = wmi.WMI()
            except Exception:
                pass
    
    def get_memory_usage(self) -> Dict:
        """Get current memory usage"""
        mem = psutil.virtual_memory()
        swap = psutil.swap_memory()
        
        return {
            "total": mem.total,
            "available": mem.available,
            "used": mem.used,
            "percent": mem.percent,
            "total_gb": round(mem.total / (1024**3), 2),
            "available_gb": round(mem.available / (1024**3), 2),
            "used_gb": round(mem.used / (1024**3), 2),
            "swap_total_gb": round(swap.total / (1024**3), 2),
            "swap_used_gb": round(swap.used / (1024**3), 2),
            "swap_percent": swap.percent
        }
    
    def get_memory_info(self) -> List[Dict]:
        """Get detailed memory hardware information"""
        memory_modules = []
        
        if not self.w:
            # Return basic info if WMI not available
            mem = psutil.virtual_memory()
            return [{
                "capacity_gb": round(mem.total / (1024**3), 2),
                "speed": "Unknown",
                "type": "Unknown",
                "manufacturer": "Unknown"
            }]
        
        try:
            for mem in self.w.Win32_PhysicalMemory():
                memory_modules.append({
                    "capacity_gb": round(int(mem.Capacity) / (1024**3), 2) if mem.Capacity else 0,
                    "speed": f"{mem.Speed} MHz" if mem.Speed else "Unknown",
                    "type": mem.MemoryType if hasattr(mem, 'MemoryType') else "Unknown",
                    "manufacturer": mem.Manufacturer if mem.Manufacturer else "Unknown",
                    "part_number": mem.PartNumber.strip() if mem.PartNumber else "Unknown"
                })
        except Exception:
            pass
        
        return memory_modules if memory_modules else [{
            "capacity_gb": round(psutil.virtual_memory().total / (1024**3), 2),
            "speed": "Unknown",
            "type": "Unknown",
            "manufacturer": "Unknown"
        }]
    
    def get_status(self) -> Dict:
        """Get RAM diagnostic status"""
        usage = self.get_memory_usage()
        
        status = "GREEN"
        message = "Normal"
        suggestion = None
        
        # Check memory usage
        if usage["percent"] > 90:
            status = "RED"
            message = f"Critical Memory Usage ({usage['percent']}%)"
            suggestion = "Close applications or add more RAM"
        elif usage["percent"] > 75:
            status = "YELLOW"
            message = f"High Memory Usage ({usage['percent']}%)"
            suggestion = "Consider closing some applications"
        
        # Check swap usage
        if usage["swap_percent"] > 50 and status == "GREEN":
            status = "YELLOW"
            message = "High Swap Usage"
            suggestion = "System is using swap memory - consider adding more RAM"
        
        return {
            "status": status,
            "message": message,
            "suggestion": suggestion,
            "metrics": {
                "total_gb": usage["total_gb"],
                "used_gb": usage["used_gb"],
                "available_gb": usage["available_gb"],
                "percent": usage["percent"],
                "swap_used_gb": usage["swap_used_gb"],
                "swap_percent": usage["swap_percent"]
            },
            "modules": self.get_memory_info()
        }
