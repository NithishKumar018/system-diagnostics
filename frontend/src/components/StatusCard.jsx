import React from 'react';
import { Link } from 'react-router-dom';

function StatusCard({ name, icon, path, data, gradient }) {
    const getStatusColor = (status) => {
        if (status === 'GREEN') return 'border-accent-green glow-green';
        if (status === 'YELLOW') return 'border-accent-yellow glow-yellow';
        if (status === 'RED') return 'border-accent-red glow-red';
        if (status === 'NOT_APPLICABLE') return 'border-gray-600';
        return 'border-dark-border';
    };

    const getStatusIcon = (status) => {
        if (status === 'GREEN') return '🟢';
        if (status === 'YELLOW') return '🟡';
        if (status === 'RED') return '🔴';
        if (status === 'NOT_APPLICABLE') return '⚪';
        return '⚪';
    };

    const getMetricDisplay = () => {
        if (!data || !data.metrics) return null;

        if (name === 'CPU' && data.metrics.temperature) {
            return `${data.metrics.temperature}°C`;
        }
        if (name === 'RAM' && data.metrics.percent) {
            return `${data.metrics.percent}%`;
        }
        if (name === 'Battery' && data.metrics && data.metrics.percent !== undefined) {
            return `${data.metrics.percent}%`;
        }
        if (name === 'Disk' && data.disks && data.disks.length > 0) {
            return `${data.disks[0].percent}%`;
        }
        if (name === 'Fan' && data.fans && data.fans.length > 0) {
            return `${data.fans[0].rpm} RPM`;
        }
        if (name === 'USB' && data.metrics) {
            return `${data.metrics.total_devices} devices`;
        }

        return null;
    };

    const status = data?.status || 'UNKNOWN';
    const message = data?.message || 'No data';
    const metric = getMetricDisplay();

    return (
        <Link
            to={path}
            className={`glass rounded-2xl p-6 border-2 ${getStatusColor(status)} hover:scale-105 transition-smooth group cursor-pointer`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-3xl group-hover:scale-110 transition-smooth shadow-lg`}>
                    {icon}
                </div>
                <div className="text-right">
                    <div className="flex items-center gap-2 justify-end mb-1">
                        <span className="text-2xl">{getStatusIcon(status)}</span>
                    </div>
                    <p className="text-sm text-gray-400">{name}</p>
                </div>
            </div>

            <div className="space-y-2">
                {metric && (
                    <div className="text-4xl font-bold text-white mb-2">
                        {metric}
                    </div>
                )}

                <p className="text-gray-300 font-medium">{message}</p>

                {data?.suggestion && (
                    <p className="text-sm text-gray-400 line-clamp-2">{data.suggestion}</p>
                )}
            </div>

            <div className="mt-4 flex items-center justify-between">
                <span className="text-accent-blue font-medium group-hover:translate-x-1 transition-smooth">
                    View Details →
                </span>
            </div>
        </Link>
    );
}

export default StatusCard;
