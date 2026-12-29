'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatNaira } from '@/lib/format';

type RevenueTrend = {
  date: string;
  revenue: number;
  orders: number;
};

type Props = {
  data: RevenueTrend[];
};

export function RevenueChart({ data }: Props) {
  const formattedData = data.map((item) => ({
    ...item,
    date: new Date(item.date).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280" 
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#6b7280" 
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => formatNaira(value)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '4px',
              fontSize: '14px',
            }}
            formatter={(value: any, name: any) => {
              if (name === 'revenue') {
                return [formatNaira(Number(value || 0)), 'Revenue'];
              }
              return [Number(value || 0), 'Orders'];
            }}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#1e3a8a"
            strokeWidth={3}
            dot={{ fill: '#1e3a8a', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
