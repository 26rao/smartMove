import React, { useEffect, useRef } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const CongestionChart = ({ congestionHistory }) => {
    const chartRef = useRef(null);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(30, 35, 60, 0.9)',
                titleColor: '#fff',
                bodyColor: '#a0aec0',
                borderColor: '#667eea',
                borderWidth: 1,
                padding: 12,
                displayColors: false,
            },
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                },
                ticks: {
                    color: '#a0aec0',
                    font: {
                        size: 11,
                    },
                },
            },
            y: {
                min: 0,
                max: 100,
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                },
                ticks: {
                    color: '#a0aec0',
                    font: {
                        size: 11,
                    },
                    callback: function (value) {
                        return value + '%';
                    },
                },
            },
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false,
        },
        animation: {
            duration: 750,
            easing: 'easeInOutQuart',
        },
    };

    const data = {
        labels: congestionHistory.map((_, index) => {
            const time = new Date(Date.now() - (congestionHistory.length - index - 1) * 5000);
            return time.toLocaleTimeString('en-US', { hour12: false, minute: '2-digit', second: '2-digit' });
        }),
        datasets: [
            {
                label: 'Congestion Level',
                data: congestionHistory,
                borderColor: '#667eea',
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 250);
                    gradient.addColorStop(0, 'rgba(102, 126, 234, 0.4)');
                    gradient.addColorStop(1, 'rgba(102, 126, 234, 0.0)');
                    return gradient;
                },
                fill: true,
                tension: 0.4,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#667eea',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2,
            },
        ],
    };

    return (
        <div className="chart-container">
            <h3>🚦 Congestion Level Over Time</h3>
            <div style={{ height: 'calc(100% - 40px)' }}>
                <Line ref={chartRef} options={options} data={data} />
            </div>
        </div>
    );
};

export default CongestionChart;
