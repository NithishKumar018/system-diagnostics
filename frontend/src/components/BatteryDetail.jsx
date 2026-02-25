import React from 'react';

function BatteryDetail({ data }) {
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

    if (status === 'NOT_APPLICABLE') {
        return (
            <div className="space-y-6">
                <div className="glass rounded-2xl p-12 border border-dark-border text-center">
                    <div className="text-8xl mb-6">🖥️</div>
                    <h2 className="text-3xl font-bold text-white mb-4">No Battery Detected</h2>
                    <p className="text-xl text-gray-400">This appears to be a desktop system</p>
                    <p className="text-gray-500 mt-2">Battery monitoring is only available on laptops</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Status Header */}
            <div className={`glass rounded-2xl p-8 border-2 ${getStatusColor(status)}`}>
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-5xl shadow-lg">
                        🔋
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

            {/* Battery Level */}
            {metrics && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Battery Level</h3>

                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <p className="text-7xl font-bold gradient-text">{metrics.percent}%</p>
                            <div className="flex items-center gap-2 mt-2">
                                {metrics.power_plugged ? (
                                    <>
                                        <span className="text-2xl">🔌</span>
                                        <p className="text-gray-400">Charging</p>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-2xl">⚡</span>
                                        <p className="text-gray-400">On Battery</p>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-6xl mb-2">
                                {metrics.percent > 80 ? '🔋' :
                                    metrics.percent > 50 ? '🔋' :
                                        metrics.percent > 20 ? '🪫' : '🪫'}
                            </div>
                            {metrics.time_left && !metrics.power_plugged && (
                                <p className="text-xl font-bold text-white">{metrics.time_left}</p>
                            )}
                        </div>
                    </div>

                    {/* Battery Bar */}
                    <div className="h-8 bg-dark-card rounded-full overflow-hidden relative">
                        <div
                            className={`h-full transition-all ${metrics.percent > 80 ? 'bg-accent-green' :
                                    metrics.percent > 50 ? 'bg-accent-blue' :
                                        metrics.percent > 20 ? 'bg-accent-yellow' :
                                            'bg-accent-red'
                                }`}
                            style={{ width: `${metrics.percent}%` }}
                        ></div>
                        {metrics.power_plugged && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-white font-bold text-sm">⚡ Charging</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Battery Health */}
            {metrics?.wear_percentage !== null && metrics?.wear_percentage !== undefined && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Battery Health</h3>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Battery Wear</p>
                            <p className="text-4xl font-bold text-white">{metrics.wear_percentage}%</p>
                            <p className="text-gray-400 mt-1">Capacity Lost</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Remaining Capacity</p>
                            <p className="text-4xl font-bold text-accent-green">
                                {(100 - metrics.wear_percentage).toFixed(1)}%
                            </p>
                            <p className="text-gray-400 mt-1">Of Original</p>
                        </div>
                    </div>

                    <div className="mt-4 h-4 bg-dark-card rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all ${metrics.wear_percentage > 50 ? 'bg-accent-red' :
                                    metrics.wear_percentage > 20 ? 'bg-accent-yellow' :
                                        'bg-accent-green'
                                }`}
                            style={{ width: `${metrics.wear_percentage}%` }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Battery Info */}
            {metrics && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Battery Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-dark-card rounded-lg p-4">
                            <p className="text-sm text-gray-400 mb-1">Chemistry</p>
                            <p className="text-lg font-bold text-white">{metrics.chemistry || 'Unknown'}</p>
                        </div>
                        <div className="bg-dark-card rounded-lg p-4">
                            <p className="text-sm text-gray-400 mb-1">Power Status</p>
                            <p className="text-lg font-bold text-white">
                                {metrics.power_plugged ? 'AC Power' : 'Battery Power'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Recommendations */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">💡 Battery Care Tips</h3>
                <div className="space-y-3">
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔋</span>
                        <div>
                            <p className="font-medium">Optimal Charge Range</p>
                            <p className="text-sm text-gray-400">Keep battery between 20-80% for longest lifespan</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🌡️</span>
                        <div>
                            <p className="font-medium">Avoid Heat</p>
                            <p className="text-sm text-gray-400">High temperatures degrade battery faster</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔄</span>
                        <div>
                            <p className="font-medium">Calibrate Occasionally</p>
                            <p className="text-sm text-gray-400">Fully discharge and recharge every few months</p>
                        </div>
                    </div>
                    {metrics?.wear_percentage > 50 && (
                        <div className="flex items-start gap-3 text-accent-red">
                            <span className="text-2xl">⚠️</span>
                            <div>
                                <p className="font-medium">Consider Replacement</p>
                                <p className="text-sm text-gray-400">Battery has significant wear - replacement recommended</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default BatteryDetail;
