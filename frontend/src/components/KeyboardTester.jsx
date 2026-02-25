import React, { useState, useEffect } from 'react';
import { diagnosticsAPI } from '../services/api';

function KeyboardTester() {
    const [pressedKeys, setPressedKeys] = useState(new Set());
    const [testedKeys, setTestedKeys] = useState(new Set());
    const [layout, setLayout] = useState([]);

    useEffect(() => {
        // Fetch keyboard layout
        diagnosticsAPI.getKeyboardLayout()
            .then(response => setLayout(response.data.layout))
            .catch(err => console.error('Error fetching layout:', err));

        const handleKeyDown = (e) => {
            e.preventDefault();
            const code = e.code;

            setPressedKeys(prev => new Set(prev).add(code));
            setTestedKeys(prev => new Set(prev).add(code));

            // Log to backend
            diagnosticsAPI.logKeyPress(code).catch(err => console.error('Error logging key:', err));
        };

        const handleKeyUp = (e) => {
            e.preventDefault();
            const code = e.code;

            setPressedKeys(prev => {
                const next = new Set(prev);
                next.delete(code);
                return next;
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const getKeyColor = (keyCode) => {
        if (pressedKeys.has(keyCode)) return 'bg-accent-green border-accent-green glow-green';
        if (testedKeys.has(keyCode)) return 'bg-accent-blue/30 border-accent-blue';
        return 'bg-dark-card border-dark-border';
    };

    const getKeyLabel = (keyCode) => {
        return keyCode
            .replace('Key', '')
            .replace('Digit', '')
            .replace('Arrow', '')
            .replace('Left', '←')
            .replace('Right', '→')
            .replace('Up', '↑')
            .replace('Down', '↓')
            .replace('Backquote', '`')
            .replace('Minus', '-')
            .replace('Equal', '=')
            .replace('BracketLeft', '[')
            .replace('BracketRight', ']')
            .replace('Backslash', '\\')
            .replace('Semicolon', ';')
            .replace('Quote', "'")
            .replace('Comma', ',')
            .replace('Period', '.')
            .replace('Slash', '/');
    };

    const handleReset = () => {
        setTestedKeys(new Set());
        diagnosticsAPI.resetKeyboardTest().catch(err => console.error('Error resetting:', err));
    };

    const totalKeys = layout.reduce((sum, row) => sum + row.length, 0);
    const testedCount = testedKeys.size;
    const completionPercent = totalKeys > 0 ? Math.round((testedCount / totalKeys) * 100) : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="glass rounded-2xl p-8 border border-dark-border">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-5xl shadow-lg">
                        ⌨️
                    </div>
                    <div className="flex-1">
                        <h2 className="text-3xl font-bold gradient-text mb-2">Keyboard Tester</h2>
                        <p className="text-gray-400 text-lg">Press each key to test functionality</p>
                    </div>
                </div>
            </div>

            {/* Progress */}
            <div className="grid grid-cols-3 gap-6">
                <div className="glass rounded-xl p-6 border border-dark-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Keys Tested</p>
                            <p className="text-4xl font-bold text-white">{testedCount}</p>
                        </div>
                        <div className="text-5xl">✅</div>
                    </div>
                </div>

                <div className="glass rounded-xl p-6 border border-dark-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Total Keys</p>
                            <p className="text-4xl font-bold text-white">{totalKeys}</p>
                        </div>
                        <div className="text-5xl">⌨️</div>
                    </div>
                </div>

                <div className="glass rounded-xl p-6 border border-dark-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Completion</p>
                            <p className="text-4xl font-bold gradient-text">{completionPercent}%</p>
                        </div>
                        <div className="text-5xl">📊</div>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="glass rounded-xl p-6 border border-dark-border">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-400">Testing Progress</p>
                    <p className="text-white font-bold">{completionPercent}%</p>
                </div>
                <div className="h-4 bg-dark-card rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-accent-blue to-accent-purple transition-all"
                        style={{ width: `${completionPercent}%` }}
                    ></div>
                </div>
            </div>

            {/* Instructions */}
            <div className="glass rounded-xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-3 text-white">How to Use</h3>
                <div className="grid grid-cols-3 gap-4">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-dark-card border border-dark-border flex items-center justify-center text-gray-400 flex-shrink-0">
                            ⚪
                        </div>
                        <div>
                            <p className="font-medium text-white">Gray</p>
                            <p className="text-sm text-gray-400">Not tested yet</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-accent-green border-accent-green glow-green flex items-center justify-center text-white flex-shrink-0">
                            ✓
                        </div>
                        <div>
                            <p className="font-medium text-white">Green</p>
                            <p className="text-sm text-gray-400">Currently pressed</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-accent-blue/30 border-accent-blue flex items-center justify-center text-white flex-shrink-0">
                            ✓
                        </div>
                        <div>
                            <p className="font-medium text-white">Blue</p>
                            <p className="text-sm text-gray-400">Already tested</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Keyboard Layout */}
            <div className="glass rounded-2xl p-8 border border-dark-border">
                <div className="space-y-2">
                    {layout.map((row, rowIndex) => (
                        <div key={rowIndex} className="flex gap-2 justify-center">
                            {row.map(keyCode => (
                                <div
                                    key={keyCode}
                                    className={`px-4 py-3 rounded-lg border-2 transition-all font-mono text-sm font-medium ${getKeyColor(keyCode)}`}
                                    style={{
                                        minWidth: keyCode === 'Space' ? '300px' :
                                            keyCode === 'Backspace' ? '100px' :
                                                keyCode === 'Tab' ? '80px' :
                                                    keyCode === 'CapsLock' ? '90px' :
                                                        keyCode === 'Enter' ? '90px' :
                                                            keyCode.includes('Shift') ? '110px' :
                                                                keyCode.includes('Control') ? '80px' :
                                                                    '60px',
                                        textAlign: 'center'
                                    }}
                                >
                                    {getKeyLabel(keyCode)}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between glass rounded-xl p-6 border border-dark-border">
                <div>
                    <p className="text-gray-400 mb-1">Testing Status</p>
                    <p className="text-xl font-bold text-white">
                        {completionPercent === 100 ? '🎉 All keys tested!' :
                            completionPercent > 50 ? '👍 More than half done!' :
                                completionPercent > 0 ? '🚀 Keep testing!' :
                                    '⌨️ Start pressing keys'}
                    </p>
                </div>
                <button
                    onClick={handleReset}
                    className="px-6 py-3 rounded-lg bg-accent-red hover:bg-accent-red/80 text-white font-medium transition-smooth flex items-center gap-2"
                >
                    <span>🔄</span>
                    <span>Reset Test</span>
                </button>
            </div>

            {/* Important Note */}
            <div className="glass rounded-xl p-6 border-2 border-accent-yellow">
                <div className="flex items-start gap-4">
                    <div className="text-4xl">⚠️</div>
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2">Important Note</h3>
                        <p className="text-gray-300 mb-2">
                            This tool can <strong>diagnose</strong> keyboard issues but <strong>cannot physically repair</strong> them.
                        </p>
                        <p className="text-gray-400 text-sm">
                            If keys are not responding, it may indicate hardware damage requiring keyboard replacement or professional repair.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default KeyboardTester;
