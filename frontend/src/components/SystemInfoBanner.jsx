import React, { useState, useEffect } from 'react';
import { diagnosticsAPI } from '../services/api';

function SystemInfoBanner() {
    const [systemInfo, setSystemInfo] = useState(null);
    const [nbfcStatus, setNbfcStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSystemInfo = async () => {
            try {
                const [sysResponse, nbfcResponse] = await Promise.all([
                    diagnosticsAPI.detectSystem(),
                    diagnosticsAPI.getNBFCStatus()
                ]);
                setSystemInfo(sysResponse.data);
                setNbfcStatus(nbfcResponse.data);
            } catch (err) {
                console.error('Error fetching system info:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchSystemInfo();
    }, []);

    if (loading || !systemInfo) {
        return (
            <div className="glass rounded-2xl p-6 border border-dark-border mb-6 animate-pulse">
                <div className="h-6 bg-dark-card rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-dark-card rounded w-1/2"></div>
            </div>
        );
    }

    const { system, cpu, gpu, ram } = systemInfo;

    return (
        <div className="glass rounded-2xl p-6 border border-dark-border mb-6">
            {/* System Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-3xl shadow-lg">
                        💻
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            {system.manufacturer} {system.model}
                        </h2>
                        <p className="text-gray-400">
                            {system.os} {system.os_release}
                        </p>
                    </div>
                </div>

                {/* NBFC Status Badge */}
                {nbfcStatus && (
                    <div className={`px-4 py-2 rounded-lg ${nbfcStatus.service_running
                            ? 'bg-accent-green/20 border border-accent-green'
                            : 'bg-accent-yellow/20 border border-accent-yellow'
                        }`}>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">{nbfcStatus.service_running ? '🟢' : '🟡'}</span>
                            <div>
                                <p className="text-sm font-medium text-white">
                                    {nbfcStatus.service_running ? 'NBFC Active' : 'NBFC Installed'}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {nbfcStatus.service_running ? 'Real fan control enabled' : 'Service not running'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Hardware Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* CPU */}
                <div className="bg-dark-card rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">🔷</span>
                        <div>
                            <p className="text-xs text-gray-400">Processor</p>
                            <p className="text-sm font-medium text-white">{cpu.manufacturer}</p>
                        </div>
                    </div>
                    <p className="text-xs text-gray-300 truncate">{cpu.name}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        {cpu.cores} Cores / {cpu.threads} Threads
                    </p>
                </div>

                {/* GPU */}
                {gpu && gpu.length > 0 && (
                    <div className="bg-dark-card rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">🎮</span>
                            <div>
                                <p className="text-xs text-gray-400">Graphics</p>
                                <p className="text-sm font-medium text-white">{gpu[0].manufacturer}</p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-300 truncate">{gpu[0].name}</p>
                        {gpu[0].vram !== 'Unknown' && (
                            <p className="text-xs text-gray-400 mt-1">VRAM: {gpu[0].vram}</p>
                        )}
                    </div>
                )}

                {/* RAM */}
                <div className="bg-dark-card rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">🧠</span>
                        <div>
                            <p className="text-xs text-gray-400">Memory</p>
                            <p className="text-sm font-medium text-white">
                                {ram.total_gb > 0 ? `${ram.total_gb} GB` : 'Unknown'}
                            </p>
                        </div>
                    </div>
                    {ram.modules && ram.modules.length > 0 && (
                        <>
                            <p className="text-xs text-gray-300">{ram.modules[0].manufacturer}</p>
                            <p className="text-xs text-gray-400 mt-1">
                                {ram.modules[0].speed} • {ram.modules.length} Module(s)
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SystemInfoBanner;
