import React from 'react';

function CPUDetail({ data }) {
    if (!data) return <div>Loading...</div>;

    const { status, message, suggestion, metrics } = data;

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

    return (
        <div className="space-y-6">
            {/* Status Header */}
            <div className={`glass rounded-2xl p-8 border-2 ${getStatusColor(status)}`}>
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-5xl shadow-lg">
                        🖥️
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

            {/* Temperature Card */}
            {metrics?.temperature && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Temperature</h3>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-6xl font-bold gradient-text">{metrics.temperature}°C</p>
                            <p className="text-gray-400 mt-2">Current CPU Temperature</p>
                        </div>
                        <div className="text-right">
                            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-5xl shadow-lg">
                                🌡️
                            </div>
                        </div>
                    </div>

                    {/* Temperature Bar */}
                    <div className="mt-6">
                        <div className="h-4 bg-dark-card rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all ${metrics.temperature > 85 ? 'bg-accent-red' :
                                        metrics.temperature > 70 ? 'bg-accent-yellow' :
                                            'bg-accent-green'
                                    }`}
                                style={{ width: `${Math.min((metrics.temperature / 100) * 100, 100)}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-2">
                            <span>0°C</span>
                            <span>50°C</span>
                            <span>100°C</span>
                        </div>
                    </div>
                </div>
            )}

            {/* CPU Load */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">CPU Load</h3>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <p className="text-5xl font-bold text-white">{metrics?.load}%</p>
                        <p className="text-gray-400 mt-2">Overall Usage</p>
                        <div className="mt-4 h-3 bg-dark-card rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-accent-blue to-accent-purple transition-all"
                                style={{ width: `${metrics?.load || 0}%` }}
                            ></div>
                        </div>
                    </div>

                    <div>
                        <p className="text-5xl font-bold text-white">{metrics?.clock_speed || 0}</p>
                        <p className="text-gray-400 mt-2">MHz Current Speed</p>
                        {metrics?.throttling && (
                            <div className="mt-4 flex items-center gap-2 text-accent-yellow">
                                <span>⚠️</span>
                                <span className="text-sm">Throttling Detected</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Per-Core Usage */}
            {metrics?.cores && metrics.cores.length > 0 && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Per-Core Usage</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {metrics.cores.map((core, index) => (
                            <div key={index} className="bg-dark-card rounded-lg p-4">
                                <p className="text-sm text-gray-400 mb-2">Core {index + 1}</p>
                                <p className="text-3xl font-bold text-white">{core}%</p>
                                <div className="mt-3 h-2 bg-dark-bg rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-accent-blue to-accent-cyan transition-all"
                                        style={{ width: `${core}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recommendations */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">💡 Recommendations</h3>
                <div className="space-y-3">
                    {status === 'GREEN' && (
                        <div className="flex items-start gap-3 text-gray-300">
                            <span className="text-2xl">✅</span>
                            <p>CPU is operating normally. No action required.</p>
                        </div>
                    )}
                    {status === 'YELLOW' && (
                        <>
                            <div className="flex items-start gap-3 text-gray-300">
                                <span className="text-2xl">⚠️</span>
                                <p>Monitor CPU temperature and ensure good ventilation.</p>
                            </div>
                            <div className="flex items-start gap-3 text-gray-300">
                                <span className="text-2xl">🌀</span>
                                <p>Check that CPU fans are working properly.</p>
                            </div>
                        </>
                    )}
                    {status === 'RED' && (
                        <>
                            <div className="flex items-start gap-3 text-accent-red">
                                <span className="text-2xl">🚨</span>
                                <p className="font-bold">Immediate action required!</p>
                            </div>
                            <div className="flex items-start gap-3 text-gray-300">
                                <span className="text-2xl">🧹</span>
                                <p>Clean CPU cooler and fans from dust.</p>
                            </div>
                            <div className="flex items-start gap-3 text-gray-300">
                                <span className="text-2xl">🔧</span>
                                <p>Check thermal paste application.</p>
                            </div>
                            <div className="flex items-start gap-3 text-gray-300">
                                <span className="text-2xl">❄️</span>
                                <p>Ensure proper case airflow.</p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CPUDetail;
