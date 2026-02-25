"""System Detection Module - Auto-detect laptop brand, model, and hardware components"""
import platform
import subprocess
import re
from typing import Dict, Optional

try:
    import wmi
    WMI_AVAILABLE = True
except ImportError:
    WMI_AVAILABLE = False


class SystemDetector:
    """Detect system hardware information"""
    
    def __init__(self):
        self.w = None
        if WMI_AVAILABLE:
            try:
                self.w = wmi.WMI()
            except Exception:
                pass
    
    def get_manufacturer(self) -> str:
        """Get laptop/PC manufacturer"""
        if platform.system() == 'Windows' and self.w:
            try:
                for item in self.w.Win32_ComputerSystem():
                    return item.Manufacturer or "Unknown"
            except Exception:
                pass
        return "Unknown"
    
    def get_model(self) -> str:
        """Get laptop/PC model"""
        if platform.system() == 'Windows' and self.w:
            try:
                for item in self.w.Win32_ComputerSystem():
                    return item.Model or "Unknown"
            except Exception:
                pass
        return "Unknown"
    
    def get_bios_info(self) -> Dict:
        """Get BIOS information"""
        if platform.system() == 'Windows' and self.w:
            try:
                for bios in self.w.Win32_BIOS():
                    return {
                        "manufacturer": bios.Manufacturer or "Unknown",
                        "version": bios.SMBIOSBIOSVersion or "Unknown",
                        "release_date": bios.ReleaseDate[:8] if bios.ReleaseDate else "Unknown"
                    }
            except Exception:
                pass
        return {"manufacturer": "Unknown", "version": "Unknown", "release_date": "Unknown"}
    
    def get_cpu_info(self) -> Dict:
        """Get CPU information"""
        if platform.system() == 'Windows' and self.w:
            try:
                for cpu in self.w.Win32_Processor():
                    return {
                        "name": cpu.Name.strip() if cpu.Name else "Unknown",
                        "manufacturer": cpu.Manufacturer or "Unknown",
                        "cores": cpu.NumberOfCores or 0,
                        "threads": cpu.NumberOfLogicalProcessors or 0,
                        "max_clock": f"{cpu.MaxClockSpeed} MHz" if cpu.MaxClockSpeed else "Unknown"
                    }
            except Exception:
                pass
        
        # Fallback to platform module
        return {
            "name": platform.processor() or "Unknown",
            "manufacturer": "Unknown",
            "cores": 0,
            "threads": 0,
            "max_clock": "Unknown"
        }
    
    def get_gpu_info(self) -> list:
        """Get GPU information"""
        gpus = []
        if platform.system() == 'Windows' and self.w:
            try:
                for gpu in self.w.Win32_VideoController():
                    gpus.append({
                        "name": gpu.Name or "Unknown",
                        "manufacturer": self._extract_gpu_manufacturer(gpu.Name or ""),
                        "driver_version": gpu.DriverVersion or "Unknown",
                        "vram": f"{int(gpu.AdapterRAM / (1024**3))} GB" if gpu.AdapterRAM else "Unknown"
                    })
            except Exception:
                pass
        
        if not gpus:
            gpus.append({"name": "Unknown", "manufacturer": "Unknown", "driver_version": "Unknown", "vram": "Unknown"})
        
        return gpus
    
    def _extract_gpu_manufacturer(self, gpu_name: str) -> str:
        """Extract GPU manufacturer from name"""
        gpu_name_lower = gpu_name.lower()
        if "nvidia" in gpu_name_lower or "geforce" in gpu_name_lower or "rtx" in gpu_name_lower or "gtx" in gpu_name_lower:
            return "NVIDIA"
        elif "amd" in gpu_name_lower or "radeon" in gpu_name_lower:
            return "AMD"
        elif "intel" in gpu_name_lower or "uhd" in gpu_name_lower or "iris" in gpu_name_lower:
            return "Intel"
        return "Unknown"
    
    def get_ram_info(self) -> Dict:
        """Get RAM information"""
        if platform.system() == 'Windows' and self.w:
            try:
                total_capacity = 0
                modules = []
                
                for mem in self.w.Win32_PhysicalMemory():
                    capacity_gb = int(mem.Capacity) / (1024**3) if mem.Capacity else 0
                    total_capacity += capacity_gb
                    
                    modules.append({
                        "manufacturer": mem.Manufacturer.strip() if mem.Manufacturer else "Unknown",
                        "capacity_gb": round(capacity_gb, 2),
                        "speed": f"{mem.Speed} MHz" if mem.Speed else "Unknown",
                        "type": mem.MemoryType or "Unknown"
                    })
                
                return {
                    "total_gb": round(total_capacity, 2),
                    "modules": modules
                }
            except Exception:
                pass
        
        return {"total_gb": 0, "modules": []}
    
    def get_disk_info(self) -> list:
        """Get disk/storage information"""
        disks = []
        if platform.system() == 'Windows' and self.w:
            try:
                for disk in self.w.Win32_DiskDrive():
                    size_gb = int(disk.Size) / (1024**3) if disk.Size else 0
                    disks.append({
                        "model": disk.Model or "Unknown",
                        "manufacturer": self._extract_disk_manufacturer(disk.Model or ""),
                        "size_gb": round(size_gb, 2),
                        "interface": disk.InterfaceType or "Unknown"
                    })
            except Exception:
                pass
        
        return disks
    
    def _extract_disk_manufacturer(self, disk_model: str) -> str:
        """Extract disk manufacturer from model name"""
        disk_model_lower = disk_model.lower()
        manufacturers = {
            "samsung": "Samsung",
            "western digital": "Western Digital",
            "wd": "Western Digital",
            "seagate": "Seagate",
            "toshiba": "Toshiba",
            "crucial": "Crucial",
            "kingston": "Kingston",
            "sandisk": "SanDisk",
            "intel": "Intel",
            "micron": "Micron",
            "sk hynix": "SK Hynix",
            "hynix": "SK Hynix"
        }
        
        for key, value in manufacturers.items():
            if key in disk_model_lower:
                return value
        
        return "Unknown"
    
    def get_motherboard_info(self) -> Dict:
        """Get motherboard information"""
        if platform.system() == 'Windows' and self.w:
            try:
                for board in self.w.Win32_BaseBoard():
                    return {
                        "manufacturer": board.Manufacturer or "Unknown",
                        "product": board.Product or "Unknown",
                        "version": board.Version or "Unknown"
                    }
            except Exception:
                pass
        
        return {"manufacturer": "Unknown", "product": "Unknown", "version": "Unknown"}
    
    def get_complete_system_info(self) -> Dict:
        """Get all system information"""
        return {
            "system": {
                "manufacturer": self.get_manufacturer(),
                "model": self.get_model(),
                "os": platform.system(),
                "os_version": platform.version(),
                "os_release": platform.release()
            },
            "bios": self.get_bios_info(),
            "cpu": self.get_cpu_info(),
            "gpu": self.get_gpu_info(),
            "ram": self.get_ram_info(),
            "disks": self.get_disk_info(),
            "motherboard": self.get_motherboard_info()
        }

# Global instance
system_detector = SystemDetector()
