import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../api/api';
import { QUERY_KEYS, REFETCH_INTERVAL } from '../constants';

export function useDashboardQuery(options = {}) {
    const { range = '24h', ...queryOptions } = options;
    const endTime = new Date();
    const startTime = new Date(endTime);
    const rangeHours = { '1h': 1, '24h': 24, '7d': 24 * 7, '30d': 24 * 30 }[range] ?? 24;
    startTime.setHours(startTime.getHours() - rangeHours);

    return useQuery({
        queryKey: [...QUERY_KEYS.DASHBOARD, range],
        queryFn: () => analyticsApi.getDashboard({
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
        }),
        refetchInterval: REFETCH_INTERVAL,
        ...queryOptions,
    });
}
