import { getAqiCategory } from '../utils/aqi.js';

export function createHourlyChart(hours) {
    if (!Array.isArray(hours) || hours.length === 0) {
        const p = document.createElement('p');
        p.textContent = 'Hourly forecast unavailable';
        return p;
    }

    const validAqis = hours
        .map((item) => item.aqi)
        .filter((aqi) => typeof aqi === 'number' && Number.isFinite(aqi));
    const maxAqi = Math.max(...validAqis, 100);

    const chartWrapper = document.createElement('div');
    chartWrapper.className = 'bg-gray-500 rounded-2xl p-5';

    const heading = document.createElement('h3');
    heading.className = 'text-lg font-bold mb-2';
    heading.textContent = 'Next 24 hours AQI';
    chartWrapper.appendChild(heading);

    const barsRow = document.createElement('div');
    barsRow.className = 'h-48 flex items-end gap-1 pt-4';
    barsRow.setAttribute('aria-hidden', 'true');

    hours.forEach((item) => {
        const hasValidAqi = typeof item.aqi === 'number' && Number.isFinite(item.aqi);
        const category = hasValidAqi ? getAqiCategory(item.aqi) : null;
        const hourLabel = typeof item.time === 'string' ? item.time.slice(11, 16) : '';

        const bar = document.createElement('div');
        bar.className = 'flex-1 rounded-t';
        const heightPercent = hasValidAqi
            ? Math.max(8, Math.round((item.aqi / maxAqi) * 100))
            : 8;
        bar.style.height = `${heightPercent}%`;
        bar.style.backgroundColor = category?.color ?? '#6b7280';
        bar.title = `${hourLabel} — AQI: ${hasValidAqi ? item.aqi : 'N/A'}`;

        barsRow.appendChild(bar);
    });

    const table = document.createElement('table');
    table.className = 'sr-only';

    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    const headers = ['Time', 'AQI', 'Category'];

    headers.forEach((headingText) => {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = headingText;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    const tbody = document.createElement('tbody');

    hours.forEach((item) => {
        const row = document.createElement('tr');

        const timeCell = document.createElement('td');
        timeCell.textContent = item.time ?? 'N/A';

        const aqiCell = document.createElement('td');
        const hasValidAqi = typeof item.aqi === 'number' && Number.isFinite(item.aqi);
        aqiCell.textContent = hasValidAqi ? String(item.aqi) : 'N/A';

        const categoryCell = document.createElement('td');
        categoryCell.textContent = hasValidAqi
            ? (getAqiCategory(item.aqi)?.label ?? 'Unavailable')
            : 'Unavailable';

        row.append(timeCell, aqiCell, categoryCell);
        tbody.appendChild(row);
    });

    table.append(thead, tbody);
    chartWrapper.append(barsRow, table);
    return chartWrapper;
}
