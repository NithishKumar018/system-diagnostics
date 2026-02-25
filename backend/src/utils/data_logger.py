"""Historical Data Logger - Stores hardware metrics over time"""
from collections import deque
from datetime import datetime
from typing import Dict, List
import threading

class HistoricalDataLogger:
    def __init__(self, max_points: int = 60):
        """
        Initialize logger
        max_points: Maximum number of data points to keep (default 60 = 1 minute at 1s intervals)
        """
        self.max_points = max_points
        self.lock = threading.Lock()
        
        # Historical data storage
        self.cpu_history = deque(maxlen=max_points)
        self.fan_history = deque(maxlen=max_points)
        self.ram_history = deque(maxlen=max_points)
        self.disk_history = deque(maxlen=max_points)
    
    def log_cpu_data(self, temperature: float, load: float):
        """Log CPU metrics"""
        with self.lock:
            self.cpu_history.append({
                "timestamp": datetime.now().isoformat(),
                "temperature": temperature,
                "load": load
            })
    
    def log_fan_data(self, fans: List[Dict]):
        """Log fan metrics"""
        with self.lock:
            fan_data = {
                "timestamp": datetime.now().isoformat(),
                "fans": {}
            }
            for fan in fans:
                fan_data["fans"][fan["name"]] = fan["rpm"]
            self.fan_history.append(fan_data)
    
    def log_ram_data(self, percent: float, used_gb: float):
        """Log RAM metrics"""
        with self.lock:
            self.ram_history.append({
                "timestamp": datetime.now().isoformat(),
                "percent": percent,
                "used_gb": used_gb
            })
    
    def log_disk_data(self, disks: List[Dict]):
        """Log disk metrics"""
        with self.lock:
            disk_data = {
                "timestamp": datetime.now().isoformat(),
                "disks": {}
            }
            for disk in disks:
                disk_data["disks"][disk["device"]] = disk["percent"]
            self.disk_history.append(disk_data)
    
    def get_cpu_history(self) -> List[Dict]:
        """Get CPU historical data"""
        with self.lock:
            return list(self.cpu_history)
    
    def get_fan_history(self) -> List[Dict]:
        """Get fan historical data"""
        with self.lock:
            return list(self.fan_history)
    
    def get_ram_history(self) -> List[Dict]:
        """Get RAM historical data"""
        with self.lock:
            return list(self.ram_history)
    
    def get_disk_history(self) -> List[Dict]:
        """Get disk historical data"""
        with self.lock:
            return list(self.disk_history)
    
    def clear_all(self):
        """Clear all historical data"""
        with self.lock:
            self.cpu_history.clear()
            self.fan_history.clear()
            self.ram_history.clear()
            self.disk_history.clear()

# Global logger instance
data_logger = HistoricalDataLogger(max_points=60)
