import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { diagnosticsAPI } from '../services/api';

function FanDetailWithCharts({ data }) {
    const [fanHistory, setFanHistory] = useState([]);
    const [fanStates, setFanStates] = useState({});
    const [selectedFan, setSelectedFan] = useState(null);

    useEffect(() => {
        // Fetch historical data
        const fetchHistory = async () => {
            try {
                const response = await diagnosticsAPI.getFanHistory();
                setFanHistory(response.data.data || []);
            } catch (err) {
                console.error('Error fetching fan history:', err);
            }
        };

        // Fetch fan control states
        const fetchStates = async () => {
            try {
                const response = await diagnosticsAPI.getFanStates();
                setFanStates(response.data || {});
            } catch (err) {
                console.error('Error fetching fan states:', err);
            }
        };

        fetchHistory();
        fetchStates();

        // Refresh every 3 seconds
        const interval = setInterval(() => {
            fetchHistory();
            fetchStates();
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    const handleToggleFan = async (fanName) => {
        const currentState = fanStates[fanName]?.enabled ?? true;
        try {
            await diagnosticsAPI.controlFan(fanName, !currentState);
            // Refresh states
            const response = await diagnosticsAPI.getFanStates();
            setFanStates(response.data || {});
        } catch (err) {
            console.error('Error toggling fan:', err);
        }
    };

    const handleSetSpeed = async (fanName, rpm) => {
        try {
            await diagnosticsAPI.setFanSpeed(fanName, rpm);
        } catch (err) {
            console.error('Error setting fan speed:', err);
        }
    };

    if (!data) return <div>Loading...</div>;

    const { status, message, suggestion, fans, cpu_temperature } = data;

    const getStatusColor = (status) => {
        if (status === 'GREEN') return 'border-accent-green glow-green';
        if (status === 'YELLOW') return 'border-accent-yellow glow-yellow';
        if (status === 'RED') return 'border-accent-red glow-red';
        return 'border-dark-border';
    };

    const getStatusIcon = (status) => {
        if (status === 'GREEN') return '🟢';
        if (status === 'YELLOW') return '🟡';
        if (status === 'RED') return '🔴';
        return '⚪';
    };

    // Prepare chart data
    const chartData = fanHistory.map(entry => {
        const point = {
            time: new Date(entry.timestamp).toLocaleTimeString(),
        };
        Object.keys(entry.fans || {}).forEach(fanName => {
            point[fanName] = entry.fans[fanName];
        });
        return point;
    });

    const fanColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
        <div className="space-y-6">
            {/* Status Header */}
            <div className={`glass rounded-2xl p-8 border-2 ${getStatusColor(status)}`}>
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-5xl shadow-lg animate-spin-slow">
                        🌀
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-4xl">{getStatusIcon(status)}</span>
                            <h2 className="text-3xl font-bold text-white">{message}</h2>
                        </div>
                        {suggestion && (
                            <p className="text-gray-300 text-lg">{suggestion}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Real-Time Chart */}
            {chartData.length > 0 && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">📊 Fan Speed History (Last 60 seconds)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="time" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" label={{ value: 'RPM', angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                labelStyle={{ color: '#f3f4f6' }}
                            />
                            <Legend />
                            {fans && fans.map((fan, index) => (
                                <Line
                                    key={fan.name}
                                    type="monotone"
                                    dataKey={fan.name}
                                    stroke={fanColors[index % fanColors.length]}
                                    strokeWidth={2}
                                    dot={false}
                                    animationDuration={300}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* CPU Temperature Context */}
            {cpu_temperature && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 mb-1">CPU Temperature</p>
                            <p className="text-4xl font-bold text-white">{cpu_temperature}°C</p>
                        </div>
                        <div className="text-5xl">🌡️</div>
                    </div>
                </div>
            )}

            {/* Fan Control & Status Cards */}
            {fans && fans.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {fans.map((fan, index) => {
                        const fanState = fanStates[fan.name] || { enabled: true, manual_rpm: null };
                        return (
                            <div
                                key={index}
                                className={`glass rounded-2xl p-6 border-2 ${getStatusColor(fan.status)}`}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold text-white">{fan.name}</h3>
                                    <span className="text-3xl">{getStatusIcon(fan.status)}</span>
                                </div>

                                <div className="mb-4">
                                    <p className="text-5xl font-bold gradient-text">{fan.rpm}</p>
                                    <p className="text-gray-400 mt-1">RPM</p>
                                </div>

                                {/* RPM Visualization */}
                                <div className="mb-4">
                                    <div className="h-3 bg-dark-card rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all ${fan.rpm === 0 ? 'bg-accent-red' :
                                                    fan.rpm < 500 ? 'bg-accent-yellow' :
                                                        'bg-accent-green'
                                                }`}
                                            style={{ width: `${Math.min((fan.rpm / 3000) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                                        <span>0</span>
                                        <span>1500</span>
                                        <span>3000 RPM</span>
                                    </div>
                                </div>

                                {/* Fan Control */}
                                <div className="space-y-3 mb-4">
                                    <div className="flex items-center justify-between bg-dark-card rounded-lg p-3">
                                        <span className="text-gray-300">Fan Control</span>
                                        <button
                                            onClick={() => handleToggleFan(fan.name)}
                                            className={`px-4 py-2 rounded-lg font-medium transition-smooth ${fanState.enabled
                                                    ? 'bg-accent-green text-white'
                                                    : 'bg-accent-red text-white'
                                                }`}
                                        >
                                            {fanState.enabled ? 'ON' : 'OFF'}
                                        </button>
                                    </div>

                                    {/* Speed Presets */}
                                    <div className="bg-dark-card rounded-lg p-3">
                                        <p className="text-sm text-gray-400 mb-2">Speed Presets (Simulated)</p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleSetSpeed(fan.name, 800)}
                                                className="flex-1 px-3 py-2 bg-dark-bg hover:bg-accent-blue/20 text-gray-300 rounded-lg text-sm transition-smooth"
                                            >
                                                Low
                                            </button>
                                            <button
                                                onClick={() => handleSetSpeed(fan.name, 1500)}
                                                className="flex-1 px-3 py-2 bg-dark-bg hover:bg-accent-blue/20 text-gray-300 rounded-lg text-sm transition-smooth"
                                            >
                                                Med
                                            </button>
                                            <button
                                                onClick={() => handleSetSpeed(fan.name, 2500)}
                                                className="flex-1 px-3 py-2 bg-dark-bg hover:bg-accent-blue/20 text-gray-300 rounded-lg text-sm transition-smooth"
                                            >
                                                High
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-gray-300 font-medium">{fan.message}</p>
                                    {fan.suggestion && (
                                        <p className="text-sm text-gray-400">{fan.suggestion}</p>
                                    )}
                                    {fan.simulated && (
                                        <p className="text-xs text-accent-purple">⚠️ Simulated data (monitoring software not detected)</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="glass rounded-2xl p-8 border border-dark-border text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-white mb-2">No Fans Detected</h3>
                    <p className="text-gray-400 mb-4">
                        Fan monitoring requires LibreHardwareMonitor or OpenHardwareMonitor on Windows
                    </p>
                </div>
            )}

            {/* Important Note */}
            <div className="glass rounded-xl p-6 border-2 border-accent-yellow">
                <div className="flex items-start gap-4">
                    <div className="text-4xl">⚠️</div>
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2">Testing Mode</h3>
                        <p className="text-gray-300 mb-2">
                            Fan controls are <strong>simulated for testing purposes</strong>. Real hardware control requires:
                        </p>
                        <ul className="text-sm text-gray-400 list-disc list-inside space-y-1">
                            <li>Motherboard/laptop firmware support</li>
                            <li>Vendor-specific drivers or SDKs</li>
                            <li>Administrator privileges</li>
                            <li>Compatible hardware (not all systems support fan control)</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FanDetailWithCharts;
