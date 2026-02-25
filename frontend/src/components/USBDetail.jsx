import React from 'react';

function USBDetail({ data }) {
    if (!data) return <div>Loading...</div>;

    const { status, message, suggestion, metrics, devices } = data;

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
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-5xl shadow-lg">
                        🔌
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

            {/* Device Count */}
            {metrics && (
                <div className="grid grid-cols-2 gap-6">
                    <div className="glass rounded-2xl p-6 border border-dark-border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400 mb-1">Total Devices</p>
                                <p className="text-5xl font-bold gradient-text">{metrics.total_devices}</p>
                            </div>
                            <div className="text-6xl">🔌</div>
                        </div>
                    </div>

                    <div className="glass rounded-2xl p-6 border border-dark-border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400 mb-1">Problem Devices</p>
                                <p className={`text-5xl font-bold ${metrics.problem_devices > 0 ? 'text-accent-red' : 'text-accent-green'}`}>
                                    {metrics.problem_devices}
                                </p>
                            </div>
                            <div className="text-6xl">
                                {metrics.problem_devices > 0 ? '⚠️' : '✅'}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Device List */}
            {devices && devices.length > 0 ? (
                <div className="glass rounded-2xl p-6 border border-dark-border">
                    <h3 className="text-xl font-bold mb-4 text-white">Connected USB Devices</h3>
                    <div className="space-y-3">
                        {devices.map((device, index) => (
                            <div
                                key={index}
                                className={`bg-dark-card rounded-lg p-4 border ${device.status === 'OK' ? 'border-dark-border' : 'border-accent-yellow'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-2xl">🔌</span>
                                            <p className="font-bold text-white">{device.name}</p>
                                        </div>
                                        <p className="text-sm text-gray-400 ml-9">{device.device_id}</p>
                                        {device.description && device.description !== device.name && (
                                            <p className="text-xs text-gray-500 ml-9 mt-1">{device.description}</p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${device.status === 'OK' ? 'bg-accent-green/20 text-accent-green' :
                                                device.status === 'Unknown' ? 'bg-gray-600/20 text-gray-400' :
                                                    'bg-accent-yellow/20 text-accent-yellow'
                                            }`}>
                                            {device.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="glass rounded-2xl p-8 border border-dark-border text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-white mb-2">No USB Devices Detected</h3>
                    <p className="text-gray-400">No USB devices are currently connected</p>
                </div>
            )}

            {/* USB Tips */}
            <div className="glass rounded-2xl p-6 border border-dark-border">
                <h3 className="text-xl font-bold mb-4 text-white">💡 USB Device Tips</h3>
                <div className="space-y-3">
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔌</span>
                        <div>
                            <p className="font-medium">Check Connections</p>
                            <p className="text-sm text-gray-400">Ensure USB cables are securely connected</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔄</span>
                        <div>
                            <p className="font-medium">Try Different Ports</p>
                            <p className="text-sm text-gray-400">If a device isn't working, try another USB port</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">⚡</span>
                        <div>
                            <p className="font-medium">Power Requirements</p>
                            <p className="text-sm text-gray-400">Some devices need powered USB hubs</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 text-gray-300">
                        <span className="text-2xl">🔧</span>
                        <div>
                            <p className="font-medium">Update Drivers</p>
                            <p className="text-sm text-gray-400">Keep USB device drivers up to date</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default USBDetail;
