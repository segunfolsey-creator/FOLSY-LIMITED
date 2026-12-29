import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/session';

export async function GET(request: NextRequest) {
  await requireAdmin();
  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get('data');

    if (!dataParam) {
      return new NextResponse('Missing data parameter', { status: 400 });
    }

    const data = JSON.parse(decodeURIComponent(dataParam));

    // Build CSV content
    let csv = '';

    // Summary section
    csv += 'Sales Analytics Report\n';
    csv += `Period:,${data.period}\n`;
    csv += `Date Range:,${new Date(data.dateRange.from).toLocaleDateString()} - ${new Date(data.dateRange.to).toLocaleDateString()}\n`;
    csv += '\n';

    // Key Metrics
    csv += 'Key Metrics\n';
    csv += 'Metric,Current,Previous,Change %\n';
    csv += `Total Revenue,${data.metrics.totalRevenue},${data.metrics.previousRevenue},${((data.metrics.totalRevenue - data.metrics.previousRevenue) / (data.metrics.previousRevenue || 1) * 100).toFixed(2)}%\n`;
    csv += `Total Orders,${data.metrics.totalOrders},${data.metrics.previousOrders},${((data.metrics.totalOrders - data.metrics.previousOrders) / (data.metrics.previousOrders || 1) * 100).toFixed(2)}%\n`;
    csv += `Average Order Value,${data.metrics.averageOrderValue.toFixed(2)},${data.metrics.previousAverageOrderValue.toFixed(2)},${((data.metrics.averageOrderValue - data.metrics.previousAverageOrderValue) / (data.metrics.previousAverageOrderValue || 1) * 100).toFixed(2)}%\n`;
    csv += '\n';

    // Revenue Trend
    csv += 'Daily Revenue Trend\n';
    csv += 'Date,Revenue,Orders\n';
    data.revenueTrend.forEach((item: any) => {
      csv += `${item.date},${item.revenue},${item.orders}\n`;
    });
    csv += '\n';

    // Category Sales
    csv += 'Sales by Category\n';
    csv += 'Category,Revenue,Order Count,Product Count\n';
    data.categorySales.forEach((item: any) => {
      csv += `${item.categoryName},${item.revenue},${item.orderCount},${item.productCount}\n`;
    });
    csv += '\n';

    // Top Products
    csv += 'Top Products\n';
    csv += 'Product Name,Revenue,Units Sold,Order Count\n';
    data.topProducts.forEach((item: any) => {
      csv += `"${item.productName}",${item.revenue},${item.unitsSold},${item.orderCount}\n`;
    });
    csv += '\n';

    // State Sales
    csv += 'Sales by State\n';
    csv += 'State,Revenue,Order Count\n';
    data.stateSales.forEach((item: any) => {
      csv += `${item.state},${item.revenue},${item.orderCount}\n`;
    });
    csv += '\n';

    // Large Orders
    csv += 'Large Orders (₦50,000+)\n';
    csv += 'Order Number,Email,Total,Item Count,Date\n';
    data.largeOrders.forEach((item: any) => {
      csv += `${item.number},"${item.email}",${item.total},${item.itemCount},${new Date(item.createdAt).toLocaleString()}\n`;
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="sales-report-${data.period}-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('CSV export error:', error);
    return new NextResponse('Error generating CSV', { status: 500 });
  }
}
