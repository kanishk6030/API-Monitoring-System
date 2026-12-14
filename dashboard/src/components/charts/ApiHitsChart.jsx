import { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui';
import { useChartTheme } from '../../hooks/useChartTheme';
import styles from '../../styles/modules/charts/Charts.module.scss';

export function ApiHitsChart({ data = [] }) {
    const chart = useChartTheme();
    const isEmpty = data.length === 0 || data.every((point) => point.total === 0);
    const options = useMemo(() => ({
        chart: { type: 'line', toolbar: { show: false }, background: 'transparent', zoom: { enabled: false } },
        theme: { mode: chart.mode },
        stroke: { curve: 'straight', width: 3 },
        markers: { size: 3, strokeWidth: 2, strokeColors: '#171717' },
        dataLabels: { enabled: false },
        grid: { borderColor: '#d2cabb', strokeDashArray: 4 },
        xaxis: { categories: data.map((point) => point.label), labels: { style: { colors: '#555', fontFamily: 'JetBrains Mono' } } },
        yaxis: { labels: { style: { colors: '#555', fontFamily: 'JetBrains Mono' } } },
        colors: ['#171717', '#4b9d39', '#ff6b6b'],
        legend: { position: 'top', horizontalAlign: 'right', labels: { colors: '#171717' } },
        tooltip: { theme: 'light' },
    }), [chart.mode, data]);
    const series = useMemo(() => [
        { name: 'Total requests', data: data.map((point) => point.total) },
        { name: 'Successful requests', data: data.map((point) => point.success) },
        { name: 'Failed requests', data: data.map((point) => point.failed) },
    ], [data]);

    return <Card className={styles.chartCard}><CardHeader><CardTitle>API Traffic</CardTitle><CardDescription>Total, successful, and failed requests in the selected window.</CardDescription></CardHeader><CardContent>{isEmpty ? <div className={styles.emptyChart}><p>No traffic data available</p><span>Traffic will appear after telemetry is processed.</span></div> : <Chart options={options} series={series} type="line" height={360} />}</CardContent></Card>;
}
