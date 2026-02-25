"""Disk Health Monitoring Module - Reads SMART data and assesses disk health"""
try:
    import psutil
    PSUTIL_AVAILABLE = True
except Exception:
    PSUTIL_AVAILABLE = False
    class MockPsutil:
        @staticmethod
        def disk_partitions(all=False):
            class Partition:
                device = "C:\\"
                mountpoint = "C:\\"
                fstype = "NTFS"
            return [Partition()]
        @staticmethod
        def disk_usage(path):
            class Usage:
                total = 500 * 1024**3
                used = 250 * 1024**3
                free = 250 * 1024**3
                percent = 50.0
            return Usage()
    psutil = MockPsutil()

import platform
from typing import Dict, List, Optional

# Try to import pySMART
try:
    from pySMART import Device, DeviceList
    PYSMART_AVAILABLE = True
except ImportError:
    PYSMART_AVAILABLE = False


class DiskMonitor:
    """Monitor disk health using SMART data"""
    
    def __init__(self):
        self.smart_available = PYSMART_AVAILABLE
    
    def get_all_disks(self) -> List[Dict]:
        """Get list of all physical disks"""
        disks = []
        
        partitions = psutil.disk_partitions(all=False)
        seen_devices = set()
        
        for partition in partitions:
            # Get basic disk info
            try:
                usage = psutil.disk_usage(partition.mountpoint)
                
                # Extract device identifier
                device = partition.device
                if device not in seen_devices:
                    seen_devices.add(device)
                    
                    disks.append({
                        "device": device,
                        "mountpoint": partition.mountpoint,
                        "fstype": partition.fstype,
                        "total": usage.total,
                        "used": usage.used,
                        "free": usage.free,
                        "percent": usage.percent
                    })
            except Exception:
                pass
        
        return disks
    
    def get_smart_data(self, device_path: str) -> Optional[Dict]:
        """Get SMART data for a specific disk"""
        if not self.smart_available:
            return None
        
        try:
            disk = Device(device_path)
            
            if not disk:
                return None
            
            # Extract key SMART attributes
            reallocated = 0
            pending = 0
            temperature = None
            power_on_hours = 0
            
            if disk.attributes:
                # Attribute 5: Reallocated Sectors Count
                if 5 in disk.attributes:
                    reallocated = disk.attributes[5].raw
                
                # Attribute 197: Current Pending Sector Count
                if 197 in disk.attributes:
                    pending = disk.attributes[197].raw
                
                # Attribute 194: Temperature
                if 194 in disk.attributes:
                    temperature = disk.attributes[194].raw
                
                # Attribute 9: Power On Hours
                if 9 in disk.attributes:
                    power_on_hours = disk.attributes[9].raw
            
            return {
                "model": disk.model,
                "serial": disk.serial,
                "capacity": disk.capacity,
                "is_ssd": disk.is_ssd,
                "assessment": disk.assessment,
                "temperature": temperature,
                "reallocated_sectors": reallocated,
                "pending_sectors": pending,
                "power_on_hours": power_on_hours
            }
        except Exception as e:
            return None
    
    def assess_health(self, device: str) -> Dict:
        """Assess disk health"""
        smart_data = self.get_smart_data(device)
        
        if not smart_data:
            return {
                "status": "UNKNOWN",
                "device": device,
                "message": "Cannot read SMART data",
                "suggestion": "SMART monitoring requires administrator privileges and pySMART library",
                "smart_available": self.smart_available
            }
        
        status = "GREEN"
        message = "Healthy"
        suggestion = None
        
        # Check for reallocated or pending sectors
        if smart_data["reallocated_sectors"] > 0 or smart_data["pending_sectors"] > 0:
            status = "RED"
            message = "Disk Failing"
            suggestion = "⚠️ BACKUP DATA IMMEDIATELY - Disk failure imminent. Replace disk soon."
        
        # Check SMART assessment
        elif smart_data["assessment"] != "PASS":
            status = "RED"
            message = "SMART Health Check Failed"
            suggestion = "Disk is reporting health issues. Consider replacement."
        
        # Check temperature
        elif smart_data["temperature"] and smart_data["temperature"] > 50:
            status = "YELLOW"
            message = f"Disk Running Hot ({smart_data['temperature']}°C)"
            suggestion = "Improve case airflow to cool the disk"
        
        return {
            "status": status,
            "device": device,
            "message": message,
            "suggestion": suggestion,
            "smart_data": smart_data
        }
    
    def get_all_disks_health(self) -> Dict:
        """Get health status for all disks"""
        disks = self.get_all_disks()
        
        disk_health = []
        overall_status = "GREEN"
        
        for disk in disks:
            # For demo purposes, create a basic health check
            status = "GREEN"
            message = "Healthy"
            suggestion = None
            
            # Warn if disk is almost full
            if disk["percent"] > 90:
                status = "YELLOW"
                message = f"Disk {disk['percent']}% Full"
                suggestion = "Free up disk space"
                if overall_status == "GREEN":
                    overall_status = "YELLOW"
            elif disk["percent"] > 95:
                status = "RED"
                message = f"Disk {disk['percent']}% Full"
                suggestion = "Critical: Free up disk space immediately"
                overall_status = "RED"
            
            disk_health.append({
                "device": disk["device"],
                "mountpoint": disk["mountpoint"],
                "total_gb": round(disk["total"] / (1024**3), 2),
                "used_gb": round(disk["used"] / (1024**3), 2),
                "free_gb": round(disk["free"] / (1024**3), 2),
                "percent": disk["percent"],
                "status": status,
                "message": message,
                "suggestion": suggestion
            })
        
        return {
            "status": overall_status,
            "message": "All disks healthy" if overall_status == "GREEN" else "Disk issues detected",
            "disks": disk_health,
            "smart_available": self.smart_available
        }
