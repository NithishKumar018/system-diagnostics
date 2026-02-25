"""Fan Control Module - Simulated fan control for testing"""
from typing import Dict, List

class FanController:
    def __init__(self):
        # Simulated fan states (for testing)
        self.fan_states = {
            "CPU Fan": {"enabled": True, "manual_rpm": None},
            "System Fan 1": {"enabled": True, "manual_rpm": None},
            "System Fan 2": {"enabled": True, "manual_rpm": None},
        }
    
    def set_fan_state(self, fan_name: str, enabled: bool) -> Dict:
        """Toggle fan on/off (simulated)"""
        if fan_name in self.fan_states:
            self.fan_states[fan_name]["enabled"] = enabled
            return {
                "success": True,
                "fan_name": fan_name,
                "enabled": enabled,
                "message": f"{fan_name} {'enabled' if enabled else 'disabled'}"
            }
        return {
            "success": False,
            "message": f"Fan '{fan_name}' not found"
        }
    
    def set_fan_speed(self, fan_name: str, rpm: int) -> Dict:
        """Set manual fan RPM (simulated)"""
        if fan_name in self.fan_states:
            self.fan_states[fan_name]["manual_rpm"] = rpm
            return {
                "success": True,
                "fan_name": fan_name,
                "rpm": rpm,
                "message": f"{fan_name} set to {rpm} RPM"
            }
        return {
            "success": False,
            "message": f"Fan '{fan_name}' not found"
        }
    
    def get_fan_state(self, fan_name: str) -> Dict:
        """Get current fan state"""
        if fan_name in self.fan_states:
            return self.fan_states[fan_name]
        return None
    
    def get_all_fan_states(self) -> Dict:
        """Get all fan states"""
        return self.fan_states
    
    def reset_all_fans(self) -> Dict:
        """Reset all fans to default state"""
        for fan_name in self.fan_states:
            self.fan_states[fan_name] = {"enabled": True, "manual_rpm": None}
        return {
            "success": True,
            "message": "All fans reset to default state"
        }

# Global fan controller instance
fan_controller = FanController()
