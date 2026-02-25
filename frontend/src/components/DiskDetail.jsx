import React from 'react';

function DiskDetail({ data }) {
    if (!data) return <div>Loading...</div>;

    const { status, message, disks, smart_available } = data;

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
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-5xl shadow-lg">
                        💾
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-4xl">{getStatusIcon(status)}</span>
                            <h2 className="text-3xl font-bold text-white">{message}</h2>
                        </div>
                        {!smart_available && (
                            <p className="text-gray-300 text-sm">⚠️ SMART monitoring requires administrator privileges</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Disk Cards */}
            {disks && disks.length > 0 ? (
                <div className="space-y-4">
                    {disks.map((disk, index) => (
                        <div
                            key={index}
                            className={`glass rounded-2xl p-6 border-2 ${getStatusColor(disk.status)}`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-2xl font-bold text-white">{disk.device}</h3>
                                    <p className="text-gray-400">{disk.mountpoint}</p>
                                </div>
                                <span className="text-4xl">{getStatusIcon(disk.status)}</span>
                            </div>

                            {/* Storage Usage */}
                            <div className="grid grid-cols-3 gap-4 mb-4">
                                <div>
                                    <p className="text-sm text-gray-400">Total</p>
                                    <p className="text-2xl font-bold text-white">{disk.total_gb} GB</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Used</p>
                                    <p className="text-2xl font-bold text-white">{disk.used_gb} GB</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Free</p>
                                    <p className="text-2xl font-bold text-white">{disk.free_gb} GB</p>
                                </div>
                            </div>

                            {/* Usage Bar */}
                            <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm text-gray-400">Disk Usage</p>
                                    <p className="text-lg font-bold text-white">{disk.percent}%</p>
                                </div>
                                <div className="h-4 bg-dark-card rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all ${disk.percent > 95 ? 'bg-accent-red' :
                                                disk.percent > 90 ? 'bg-accent-yellow' :
                                                    'bg-accent-green'
                                            }`}
                                        style={{ width: `${disk.percent}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Status Message */}
                            <div className="space-y-2">
                                <p className="text-gray-300 font-medium">{disk.message}</p>
                                {disk.suggestion && (
                                    <p className="text-sm text-gray-400">{disk.suggestion}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass rounded-2xl p-8 border border-dark-border text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-white mb-2">No Disks Detected</h3>
                    <p className="text-gray-400">Unable to read disk information</p>
                </div>
            )}

            {/* SMART Info */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">📊 SMART Monitoring</h3>
                {smart_available ? (
                    <div className="space-y-3">
                        <div className="flex items-start gap-3 text-gray-300">
                            <span className="text-2xl">✅</span>
                            <div>
                                <p className="font-medium">SMART Available</p>
                                <p className="text-sm text-gray-400">Advanced disk health monitoring is enabled</p>
                            </div>
                        </div>
                        <div className="bg-dark-card rounded-lg p-4">
                            <p className="text-sm text-gray-400 mb-2">SMART monitors:</p>
                            <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                                <li>Reallocated sectors (bad sectors)</li>
                                <li>Pending sectors (sectors waiting to be reallocated)</li>
                                <li>Disk temperature</li>
                                <li>Power-on hours</li>
                                <li>Overall health assessment</li>
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="flex items-start gap-3 text-accent-yellow">
                            <span className="text-2xl">⚠️</span>
                            <div>
                                <p className="font-medium">SMART Not Available</p>
                                <p className="text-sm text-gray-400">Run as administrator to enable SMART monitoring</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Recommendations */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">💡 Disk Health Tips</h3>
                <div className="space-y-3">
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">💾</span>
                        <div>
                            <p className="font-medium">Regular Backups</p>
                            <p className="text-sm text-gray-400">Always maintain backups of important data</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔴</span>
                        <div>
                            <p className="font-medium">Watch for Red Flags</p>
                            <p className="text-sm text-gray-400">Reallocated sectors indicate disk is failing</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🗑️</span>
                        <div>
                            <p className="font-medium">Free Up Space</p>
                            <p className="text-sm text-gray-400">Keep at least 10% free space for optimal performance</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DiskDetail;
