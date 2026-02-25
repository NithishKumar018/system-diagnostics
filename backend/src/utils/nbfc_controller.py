"""NBFC Integration Module - Control real laptop fans via NoteBook FanControl"""
import subprocess
import json
import os
from typing import Dict, List, Optional


class NBFCController:
    """Interface with NoteBook FanControl service for real fan control"""
    
    def __init__(self):
        self.nbfc_path = self._find_nbfc()
        self.available = self.nbfc_path is not None
        self.service_running = self._check_service() if self.available else False
    
    def _find_nbfc(self) -> Optional[str]:
        """Find NBFC installation path"""
        # Common installation paths
        possible_paths = [
            r"C:\Program Files\NoteBook FanControl\nbfc.exe",
            r"C:\Program Files (x86)\NoteBook FanControl\nbfc.exe",
            r"C:\NBFC\nbfc.exe"
        ]
        
        for path in possible_paths:
            if os.path.exists(path):
                return path
        
        return None
    
    def _check_service(self) -> bool:
        """Check if NBFC service is running"""
        if not self.nbfc_path:
            return False
        
        try:
            result = subprocess.run(
                [self.nbfc_path, "status", "-a"],
                capture_output=True,
                text=True,
                timeout=5
            )
            return result.returncode == 0
        except Exception:
            return False
    
    def get_status(self) -> Dict:
        """Get NBFC status"""
        if not self.available:
            return {
                "available": False,
                "service_running": False,
                "message": "NBFC not installed",
                "install_url": "https://github.com/hirschmann/nbfc/releases"
            }
        
        if not self.service_running:
            return {
                "available": True,
                "service_running": False,
                "message": "NBFC service not running",
                "suggestion": "Start NBFC service as Administrator"
            }
        
        try:
            result = subprocess.run(
                [self.nbfc_path, "status", "-a"],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            if result.returncode == 0:
                # Parse NBFC output
                output = result.stdout
                return {
                    "available": True,
                    "service_running": True,
                    "message": "NBFC is running",
                    "raw_output": output
                }
        except Exception as e:
            return {
                "available": True,
                "service_running": False,
                "message": f"Error getting status: {str(e)}"
            }
        
        return {
            "available": True,
            "service_running": False,
            "message": "Unable to get NBFC status"
        }
    
    def set_fan_speed(self, speed_percent: int) -> Dict:
        """
        Set fan speed percentage (0-100)
        Note: This sets ALL fans to the same speed
        """
        if not self.available or not self.service_running:
            return {
                "success": False,
                "message": "NBFC not available or not running"
            }
        
        try:
            # NBFC uses 0-100 percentage
            speed_percent = max(0, min(100, speed_percent))
            
            result = subprocess.run(
                [self.nbfc_path, "set", "-s", str(speed_percent)],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            if result.returncode == 0:
                return {
                    "success": True,
                    "message": f"Fan speed set to {speed_percent}%",
                    "speed_percent": speed_percent
                }
            else:
                return {
                    "success": False,
                    "message": f"Failed to set fan speed: {result.stderr}"
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"Error setting fan speed: {str(e)}"
            }
    
    def set_auto_mode(self) -> Dict:
        """Enable automatic fan control"""
        if not self.available or not self.service_running:
            return {
                "success": False,
                "message": "NBFC not available or not running"
            }
        
        try:
            result = subprocess.run(
                [self.nbfc_path, "set", "-a"],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            if result.returncode == 0:
                return {
                    "success": True,
                    "message": "Auto mode enabled"
                }
            else:
                return {
                    "success": False,
                    "message": f"Failed to enable auto mode: {result.stderr}"
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"Error enabling auto mode: {str(e)}"
            }
    
    def get_config_list(self) -> List[str]:
        """Get list of available NBFC configurations"""
        if not self.available:
            return []
        
        try:
            result = subprocess.run(
                [self.nbfc_path, "config", "-l"],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            if result.returncode == 0:
                # Parse configuration list
                configs = []
                for line in result.stdout.split('\n'):
                    line = line.strip()
                    if line and not line.startswith('Available'):
                        configs.append(line)
                return configs
        except Exception:
            pass
        
        return []
    
    def apply_config(self, config_name: str) -> Dict:
        """Apply a specific NBFC configuration"""
        if not self.available:
            return {
                "success": False,
                "message": "NBFC not available"
            }
        
        try:
            result = subprocess.run(
                [self.nbfc_path, "config", "-s", config_name],
                capture_output=True,
                text=True,
                timeout=5
            )
            
            if result.returncode == 0:
                return {
                    "success": True,
                    "message": f"Configuration '{config_name}' applied"
                }
            else:
                return {
                    "success": False,
                    "message": f"Failed to apply configuration: {result.stderr}"
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"Error applying configuration: {str(e)}"
            }
    
    def recommend_config(self, manufacturer: str, model: str) -> Optional[str]:
        """Recommend NBFC configuration based on laptop model"""
        configs = self.get_config_list()
        
        # Try to find exact match
        search_term = f"{manufacturer} {model}".lower()
        for config in configs:
            if search_term in config.lower():
                return config
        
        # Try manufacturer match
        for config in configs:
            if manufacturer.lower() in config.lower():
                return config
        
        return None

# Global instance
nbfc_controller = NBFCController()
