(function (global) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderWeeklyBarChart(daily7Days, options) {
    const opts = options || {};
    const totalMins = daily7Days.reduce(function (s, d) { return s + (Number(d.minutes) || 0); }, 0);
    if (totalMins === 0) {
      return '<div class="chart-empty-state">Not enough data yet. Progress tracking will begin as activities are recorded.</div>';
    }

    const height = opts.compact ? 180 : 240;
    const width = 560;
    const padLeft = 40;
    const padRight = 18;
    const padTop = 24;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const maxMins = Math.max(
      20,
      daily7Days.reduce(function (m, d) { return Math.max(m, d.minutes); }, 0)
    );
    const roundedMax = Math.ceil(maxMins / 10) * 10;

    let gridLines = '';
    for (let g = 0; g <= 4; g++) {
      const val = Math.round((roundedMax / 4) * g);
      const y = padTop + plotH - (plotH * g) / 4;
      gridLines +=
        '<line x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (width - padRight) + '" y2="' + y.toFixed(1) + '" class="chart-grid-line" />' +
        '<text x="' + (padLeft - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="chart-axis-text">' + val + 'm</text>';
    }

    const slotW = plotW / Math.max(1, daily7Days.length);
    const barW = Math.min(40, slotW * 0.56);
    let bars = '';

    daily7Days.forEach(function (d, i) {
      const barH = roundedMax > 0 ? (d.minutes / roundedMax) * plotH : 0;
      const x = padLeft + i * slotW + (slotW - barW) / 2;
      const y = padTop + plotH - barH;
      const isToday = i === daily7Days.length - 1;
      const fill = d.minutes > 0 ? (isToday ? 'url(#barGradActive)' : 'url(#barGrad)') : 'var(--border-subtle)';
      const safeH = d.minutes > 0 ? Math.max(4, barH) : 3;
      const safeY = d.minutes > 0 ? Math.min(y, padTop + plotH - 4) : padTop + plotH - 3;

      bars +=
        '<g class="chart-bar-group">' +
          '<rect x="' + x.toFixed(1) + '" y="' + safeY.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + safeH.toFixed(1) + '" rx="6" fill="' + fill + '" class="chart-bar">' +
            '<title>' + esc(d.date + ' (' + d.label + '): ' + d.minutes + ' mins, ' + d.sessions + ' session(s)') + '</title>' +
          '</rect>' +
          (d.minutes > 0
            ? '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (safeY - 6).toFixed(1) + '" text-anchor="middle" class="chart-value-text">' + d.minutes + 'm</text>'
            : '') +
          '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" class="chart-axis-text ' + (isToday ? 'is-today' : '') + '">' + esc(d.label) + '</text>' +
        '</g>';
    });

    return (
      '<svg viewBox="0 0 ' + width + ' ' + height + '" class="connect-chart-svg" role="img" aria-label="Weekly recorded engagement minutes chart">' +
        '<defs>' +
          '<linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#7C3AED" />' +
            '<stop offset="100%" stop-color="#3B82F6" />' +
          '</linearGradient>' +
          '<linearGradient id="barGradActive" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#06B6D4" />' +
            '<stop offset="100%" stop-color="#7C3AED" />' +
          '</linearGradient>' +
        '</defs>' +
        gridLines +
        bars +
      '</svg>'
    );
  }

  function renderTrendLineChart(trendPoints) {
    const hasAnySession = trendPoints.some(function (p) { return p.sessions > 0; });
    if (!hasAnySession) {
      return '<div class="chart-empty-state">Not enough data yet. Progress tracking will begin as activities are recorded.</div>';
    }

    const hasAnyScore = trendPoints.some(function (p) { return typeof p.avgScore === 'number'; });
    if (!hasAnyScore) {
      return '<div class="chart-empty-state">Sessions are recorded, but no participation scores have been entered yet. Add a score when completing or logging a session to plot the score trend.</div>';
    }

    const width = 560;
    const height = 240;
    const padLeft = 40;
    const padRight = 24;
    const padTop = 24;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    let grid = '';
    [0, 25, 50, 75, 100].forEach(function (val) {
      const y = padTop + plotH - (val / 100) * plotH;
      grid +=
        '<line x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (width - padRight) + '" y2="' + y.toFixed(1) + '" class="chart-grid-line" />' +
        '<text x="' + (padLeft - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="chart-axis-text">' + val + '%</text>';
    });

    const coords = trendPoints.map(function (p, i) {
      const x = trendPoints.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (trendPoints.length - 1)) * plotW;
      const val = typeof p.avgScore === 'number' ? Math.min(100, Math.max(0, p.avgScore)) : 0;
      const y = padTop + plotH - (val / 100) * plotH;
      return { x: x, y: y, point: p };
    });

    const scoredCoords = coords.filter(function (c) { return typeof c.point.avgScore === 'number'; });
    const polyPoints = scoredCoords.map(function (c) {
      return c.x.toFixed(1) + ',' + c.y.toFixed(1);
    }).join(' ');

    const areaPath = scoredCoords.length >= 2
      ? 'M ' + scoredCoords[0].x.toFixed(1) + ' ' + (padTop + plotH) + ' ' +
        scoredCoords.map(function (c) { return 'L ' + c.x.toFixed(1) + ' ' + c.y.toFixed(1); }).join(' ') +
        ' L ' + scoredCoords[scoredCoords.length - 1].x.toFixed(1) + ' ' + (padTop + plotH) + ' Z'
      : '';

    let dotsAndLabels = '';
    coords.forEach(function (c) {
      dotsAndLabels +=
        '<text x="' + c.x.toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" class="chart-axis-text">' + esc(c.point.label) + '</text>';
      if (typeof c.point.avgScore === 'number') {
        dotsAndLabels +=
          '<g class="chart-dot-group">' +
            '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="5.5" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="3">' +
              '<title>' + esc(c.point.label + ': ' + c.point.avgScore + '% avg score (' + c.point.minutes + ' mins, ' + c.point.sessions + ' sessions)') + '</title>' +
            '</circle>' +
            '<text x="' + c.x.toFixed(1) + '" y="' + (c.y - 10).toFixed(1) + '" text-anchor="middle" class="chart-value-text">' + c.point.avgScore + '%</text>' +
          '</g>';
      }
    });

    return (
      '<svg viewBox="0 0 ' + width + ' ' + height + '" class="connect-chart-svg" role="img" aria-label="Engagement score trend chart">' +
        '<defs>' +
          '<linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.28" />' +
            '<stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.02" />' +
          '</linearGradient>' +
        '</defs>' +
        grid +
        (areaPath ? '<path d="' + areaPath + '" fill="url(#areaGrad)" />' : '') +
        (scoredCoords.length >= 2 ? '<polyline points="' + polyPoints + '" fill="none" stroke="#0EA5E9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />' : '') +
        dotsAndLabels +
      '</svg>'
    );
  }

  function renderDomainDonutChart(domainBreakdown) {
    const activeDomains = domainBreakdown.filter(function (d) { return d.minutes > 0; });
    const totalMinutes = activeDomains.reduce(function (s, d) { return s + d.minutes; }, 0);

    if (totalMinutes === 0) {
      return '<div class="chart-empty-state">Not enough data yet. Progress tracking will begin as activities are recorded.</div>';
    }

    const size = 180;
    const cx = 90;
    const cy = 90;
    const r = 64;
    const circumference = 2 * Math.PI * r;

    let offset = 0;
    let segments = '';

    activeDomains.forEach(function (d) {
      const pct = d.minutes / totalMinutes;
      const segLen = pct * circumference;
      segments +=
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="transparent" stroke="' + esc(d.color) + '" ' +
        'stroke-width="22" stroke-dasharray="' + segLen.toFixed(2) + ' ' + (circumference - segLen).toFixed(2) + '" ' +
        'stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')">' +
          '<title>' + esc(d.domain + ': ' + d.minutes + ' mins (' + Math.round(pct * 100) + '%)') + '</title>' +
        '</circle>';
      offset += segLen;
    });

    const legendItems = activeDomains.map(function (d) {
      const pct = Math.round((d.minutes / totalMinutes) * 100);
      return (
        '<div class="donut-legend-row">' +
          '<span class="donut-dot" style="background:' + esc(d.color) + '"></span>' +
          '<span class="donut-name">' + esc(d.domain) + '</span>' +
          '<span class="donut-meta">' + d.minutes + 'm (' + pct + '%)</span>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="donut-chart-wrap">' +
        '<svg viewBox="0 0 ' + size + ' ' + size + '" class="donut-svg" role="img" aria-label="Skill domain distribution chart">' +
          segments +
          '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-center-num">' + totalMinutes + 'm</text>' +
          '<text x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle" class="donut-center-sub">Recorded Time</text>' +
        '</svg>' +
        '<div class="donut-legend">' + legendItems + '</div>' +
      '</div>'
    );
  }

  global.MAPLE_CONNECT_CHARTS = {
    renderWeeklyBarChart: renderWeeklyBarChart,
    renderTrendLineChart: renderTrendLineChart,
    renderDomainDonutChart: renderDomainDonutChart
  };
})(window);
