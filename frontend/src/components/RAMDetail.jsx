import React from 'react';

function RAMDetail({ data }) {
    if (!data) return <div>Loading...</div>;

    const { status, message, suggestion, metrics, modules } = data;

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
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-5xl shadow-lg">
                        🧠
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

            {/* Memory Usage */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">Memory Usage</h3>

                <div className="grid grid-cols-3 gap-6 mb-6">
                    <div>
                        <p className="text-sm text-gray-400 mb-1">Total</p>
                        <p className="text-4xl font-bold text-white">{metrics?.total_gb}</p>
                        <p className="text-gray-400">GB</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 mb-1">Used</p>
                        <p className="text-4xl font-bold gradient-text">{metrics?.used_gb}</p>
                        <p className="text-gray-400">GB</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-400 mb-1">Available</p>
                        <p className="text-4xl font-bold text-accent-green">{metrics?.available_gb}</p>
                        <p className="text-gray-400">GB</p>
                    </div>
                </div>

                {/* Usage Bar */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-gray-400">Memory Usage</p>
                        <p className="text-2xl font-bold text-white">{metrics?.percent}%</p>
                    </div>
                    <div className="h-6 bg-dark-card rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all ${metrics?.percent > 90 ? 'bg-accent-red' :
                                    metrics?.percent > 75 ? 'bg-accent-yellow' :
                                        'bg-gradient-to-r from-accent-pink to-accent-rose'
                                }`}
                            style={{ width: `${metrics?.percent || 0}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Swap Memory */}
            {metrics?.swap_used_gb > 0 && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Swap Memory</h3>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Swap Used</p>
                            <p className="text-3xl font-bold text-white">{metrics.swap_used_gb} GB</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Swap Usage</p>
                            <p className="text-3xl font-bold text-white">{metrics.swap_percent}%</p>
                        </div>
                    </div>
                    {metrics.swap_percent > 50 && (
                        <div className="mt-4 flex items-center gap-2 text-accent-yellow">
                            <span>⚠️</span>
                            <p className="text-sm">High swap usage may indicate insufficient RAM</p>
                        </div>
                    )}
                </div>
            )}

            {/* Memory Modules */}
            {modules && modules.length > 0 && (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Memory Modules</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {modules.map((module, index) => (
                            <div key={index} className="bg-dark-card rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="font-bold text-white">Module {index + 1}</p>
                                    <p className="text-2xl font-bold gradient-text">{module.capacity_gb} GB</p>
                                </div>
                                <div className="space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Speed:</span>
                                        <span className="text-gray-300">{module.speed}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Type:</span>
                                        <span className="text-gray-300">{module.type}</span>
                                    </div>
                                    {module.manufacturer !== 'Unknown' && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">Manufacturer:</span>
                                            <span className="text-gray-300">{module.manufacturer}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recommendations */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">💡 Memory Optimization Tips</h3>
                <div className="space-y-3">
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🚀</span>
                        <div>
                            <p className="font-medium">Close Unused Applications</p>
                            <p className="text-sm text-gray-400">Free up memory by closing programs you're not using</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔄</span>
                        <div>
                            <p className="font-medium">Restart Periodically</p>
                            <p className="text-sm text-gray-400">Restart your computer to clear memory leaks</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">➕</span>
                        <div>
                            <p className="font-medium">Upgrade RAM</p>
                            <p className="text-sm text-gray-400">If usage is consistently high, consider adding more RAM</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RAMDetail;
