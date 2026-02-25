"""Keyboard Diagnostics Module - Provides keyboard testing functionality"""
from typing import Dict, List, Set


class KeyboardMonitor:
    """Monitor keyboard testing and diagnostics"""
    
    def __init__(self):
        self.tested_keys: Set[str] = set()
    
    def get_keyboard_layout(self) -> List[List[str]]:
        """Return standard keyboard layout"""
        return [
            ['Escape', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
            ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
            ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
            ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
            ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight'],
            ['ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'MetaRight', 'ControlRight']
        ]
    
    def log_key_press(self, key_code: str) -> None:
        """Log a key press"""
        self.tested_keys.add(key_code)
    
    def get_test_results(self) -> Dict:
        """Get keyboard test results"""
        layout = self.get_keyboard_layout()
        all_keys = [key for row in layout for key in row]
        
        tested_count = len(self.tested_keys)
        total_count = len(all_keys)
        
        return {
            "tested_keys": list(self.tested_keys),
            "tested_count": tested_count,
            "total_count": total_count,
            "completion_percent": round((tested_count / total_count) * 100, 1) if total_count > 0 else 0
        }
    
    def reset_test(self) -> None:
        """Reset keyboard test"""
        self.tested_keys.clear()
    
    def get_status(self) -> Dict:
        """Get keyboard diagnostic status"""
        results = self.get_test_results()
        
        return {
            "status": "INFO",
            "message": "Keyboard testing available",
            "suggestion": "Use the keyboard tester to check for non-responsive keys",
            "metrics": {
                "tested_keys": results["tested_count"],
                "total_keys": results["total_count"],
                "completion": results["completion_percent"]
            }
        }
