(function (global) {
  'use strict';

  function sanitizePdfText(str) {
    return String(str == null ? '' : str)
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function wrapLines(text, maxChars) {
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    const lines = [];
    let current = '';
    words.forEach(function (w) {
      if (!w) return;
      if (!current) {
        current = w;
      } else if ((current + ' ' + w).length <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    });
    if (current) lines.push(current);
    return lines.length ? lines : [''];
  }

  function buildReportPdfBytes(report) {
    const pageWidth = 612;
    const pageHeight = 792;
    const marginX = 46;
    const contentW = pageWidth - marginX * 2;

    const pages = [];
    let cmds = [];
    let y = pageHeight - 44;

    function drawText(text, x, yPos, size, bold, rgb) {
      const font = bold ? '/F2' : '/F1';
      const color = rgb || [0.11, 0.14, 0.22];
      cmds.push(color[0].toFixed(3) + ' ' + color[1].toFixed(3) + ' ' + color[2].toFixed(3) + ' rg');
      cmds.push('BT ' + font + ' ' + size + ' Tf ' + x.toFixed(1) + ' ' + yPos.toFixed(1) + ' Td (' + sanitizePdfText(text) + ') Tj ET');
    }

    function drawRect(x, yBottom, w, h, fillRgb, strokeRgb) {
      if (fillRgb) {
        cmds.push(fillRgb[0].toFixed(3) + ' ' + fillRgb[1].toFixed(3) + ' ' + fillRgb[2].toFixed(3) + ' rg');
      }
      if (strokeRgb) {
        cmds.push(strokeRgb[0].toFixed(3) + ' ' + strokeRgb[1].toFixed(3) + ' ' + strokeRgb[2].toFixed(3) + ' RG');
      }
      const op = fillRgb && strokeRgb ? 'B' : fillRgb ? 'f' : 'S';
      cmds.push(x.toFixed(1) + ' ' + yBottom.toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1) + ' re ' + op);
    }

    function startNewPage() {
      if (cmds.length) pages.push(cmds.join('\n'));
      cmds = [];
      y = pageHeight - 54;
      cmds.push('0.94 0.95 0.98 rg');
      cmds.push('0 ' + (pageHeight - 34) + ' ' + pageWidth + ' 34 re f');
      drawText('MAPLE CONNECT  |  ' + report.periodLabel + ' (Continued)', marginX, pageHeight - 22, 9, true, [0.28, 0.33, 0.41]);
    }

    function ensureSpace(needed) {
      if (y - needed < 56) {
        startNewPage();
      }
    }

    function drawSectionTitle(title) {
      ensureSpace(32);
      drawText(title, marginX, y, 11, true, [0.11, 0.14, 0.22]);
      y -= 15;
    }

    // Header Banner
    drawRect(0, pageHeight - 92, pageWidth, 92, [0.486, 0.227, 0.929], null);
    drawText('MAPLE CONNECT  -  CAREGIVER GROWTH REPORT', marginX, pageHeight - 36, 17, true, [1, 1, 1]);
    drawText(report.periodLabel + '   |   Period: ' + report.dateRangeText, marginX, pageHeight - 58, 10, false, [0.92, 0.94, 1]);
    drawText('Caregiver: ' + report.caregiverName + ' (' + report.caregiverUsername + ')   |   Scope: ' + report.learnerFilter + '   |   Generated: ' + report.generatedDate, marginX, pageHeight - 75, 9, false, [0.88, 0.90, 0.98]);

    y = pageHeight - 120;

    if (!report.hasRecords) {
      drawRect(marginX, y - 64, contentW, 64, [0.965, 0.973, 0.992], [0.85, 0.88, 0.94]);
      drawText('NO RECORDS COLLECTED YET', marginX + 14, y - 24, 11, true, [0.20, 0.25, 0.35]);
      drawText('Your growth report will become available once sufficient records are collected.', marginX + 14, y - 44, 9.5, false, [0.35, 0.40, 0.50]);
      pages.push(cmds.join('\n'));
    } else {
      // Executive Summary KPI Cards (4 boxes)
      const boxGap = 10;
      const boxW = (contentW - boxGap * 3) / 4;
      const boxH = 54;
      const kpis = [
        {
          label: 'ACTIVITIES COMPLETED',
          val: String(report.completedActivitiesInPeriod),
          sub: report.completionRate !== null ? report.completionRate + '% of period tasks' : 'No activities scheduled'
        },
        {
          label: 'ACTIVITIES PENDING',
          val: String(report.pendingActivitiesInPeriod),
          sub: report.overduePending.length + ' overdue'
        },
        {
          label: 'PARTICIPATION',
          val: report.totalMinutes + ' mins',
          sub: report.totalSessions + ' recorded sessions'
        },
        {
          label: 'GOALS & ACHIEVED',
          val: report.avgGoalPct !== null ? report.avgGoalPct + '%' : 'N/A',
          sub: report.achievedGoals + ' of ' + report.totalGoals + ' achieved'
        }
      ];

      kpis.forEach(function (k, idx) {
        const bx = marginX + idx * (boxW + boxGap);
        drawRect(bx, y - boxH, boxW, boxH, [0.965, 0.973, 0.992], [0.85, 0.88, 0.94]);
        drawText(k.label, bx + 8, y - 14, 7.2, true, [0.40, 0.45, 0.55]);
        drawText(k.val, bx + 8, y - 32, 13, true, [0.486, 0.227, 0.929]);
        drawText(k.sub, bx + 8, y - 46, 8, false, [0.35, 0.40, 0.50]);
      });

      y -= boxH + 22;

      // Completed & Pending Activities
      drawSectionTitle('ACTIVITIES COMPLETED (' + report.completedList.length + ') & PENDING (' + report.pendingList.length + ')');
      if (!report.completedList.length && !report.pendingList.length) {
        drawText('No activities recorded for this period.', marginX + 6, y, 9, false, [0.40, 0.45, 0.55]);
        y -= 16;
      } else {
        report.completedList.forEach(function (a) {
          ensureSpace(16);
          drawText('[Completed] ' + a.title + ' - ' + a.assignedTo + ' (' + a.category + ', ' + a.duration + 'm, ' + (a.completedDate || a.scheduledDate) + ')', marginX + 6, y, 8.5, false, [0.12, 0.38, 0.20]);
          y -= 14;
        });
        report.pendingList.forEach(function (a) {
          ensureSpace(16);
          drawText('[' + a.status + '] ' + a.title + ' - ' + a.assignedTo + ' (' + a.category + ', Due: ' + a.scheduledDate + ', ' + a.frequency + ')', marginX + 6, y, 8.5, false, [0.45, 0.30, 0.08]);
          y -= 14;
        });
      }

      y -= 10;
      drawSectionTitle('PARTICIPATION RECORDS (' + report.logs.length + ')');
      if (!report.logs.length) {
        drawText('No participation records logged in this period.', marginX + 6, y, 9, false, [0.40, 0.45, 0.55]);
        y -= 16;
      } else {
        report.logs.forEach(function (log) {
          ensureSpace(16);
          const scorePart = typeof log.engagementScore === 'number' ? ' | Score ' + log.engagementScore + '%' : '';
          const line = log.date + ' | ' + log.learner + ' | ' + log.domain + ' | ' + log.durationMinutes + 'm' + scorePart + ' - ' + log.note;
          drawText(line.length > 98 ? line.slice(0, 95) + '...' : line, marginX + 6, y, 8.2, false, [0.22, 0.26, 0.34]);
          y -= 14;
        });
      }

      y -= 10;
      drawSectionTitle('DEVELOPMENT GOAL PROGRESS & ACHIEVEMENTS (' + report.goals.length + ')');
      if (!report.goals.length) {
        drawText('No development goals created yet.', marginX + 6, y, 9, false, [0.40, 0.45, 0.55]);
        y -= 16;
      } else {
        report.goals.forEach(function (g) {
          ensureSpace(26);
          const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
          drawText('- ' + g.title + ' (' + g.learner + ' | ' + g.domain + ')', marginX + 6, y, 9, true, [0.15, 0.18, 0.25]);
          drawText(g.currentValue + '/' + g.targetValue + ' ' + g.unit + ' (' + pct + '%)  [' + g.status + ']  Target: ' + g.targetDate, marginX + 14, y - 12, 8.3, false, [0.35, 0.40, 0.50]);
          y -= 25;
        });
      }

      y -= 8;
      drawSectionTitle('AREAS REQUIRING ATTENTION');
      if (!report.attentionGoals.length && !report.overduePending.length) {
        drawText('No goals marked Needs Attention and no overdue pending activities.', marginX + 6, y, 8.8, false, [0.40, 0.45, 0.55]);
        y -= 16;
      } else {
        report.attentionGoals.forEach(function (g) {
          ensureSpace(15);
          drawText('* Goal Needs Attention: ' + g.title + ' (' + g.currentValue + '/' + g.targetValue + ' ' + g.unit + ')', marginX + 6, y, 8.6, false, [0.60, 0.25, 0.05]);
          y -= 14;
        });
        report.overduePending.forEach(function (a) {
          ensureSpace(15);
          drawText('* Overdue Activity: ' + a.title + ' (Due ' + a.scheduledDate + ', Assigned: ' + a.assignedTo + ')', marginX + 6, y, 8.6, false, [0.60, 0.25, 0.05]);
          y -= 14;
        });
      }

      y -= 8;
      drawSectionTitle('CAREGIVER OBSERVATIONS (' + report.caregiverObservations.length + ')');
      if (!report.caregiverObservations.length) {
        drawText('None recorded yet.', marginX + 6, y, 8.8, false, [0.40, 0.45, 0.55]);
        y -= 16;
      } else {
        report.caregiverObservations.forEach(function (obs) {
          const lines = wrapLines('[' + obs.date + ' - ' + obs.author + ' | ' + obs.learner + '] ' + obs.note, 92);
          ensureSpace(lines.length * 13 + 4);
          lines.forEach(function (ln) {
            drawText(ln, marginX + 6, y, 8.6, false, [0.20, 0.24, 0.32]);
            y -= 13;
          });
          y -= 3;
        });
      }

      y -= 8;
      drawSectionTitle('PROFESSIONAL RECOMMENDATIONS (' + report.professionalRecommendations.length + ')');
      if (!report.professionalRecommendations.length) {
        drawText('None recorded yet.', marginX + 6, y, 8.8, false, [0.40, 0.45, 0.55]);
        y -= 16;
      } else {
        report.professionalRecommendations.forEach(function (rec) {
          const lines = wrapLines('[' + rec.date + ' - ' + rec.author + ' | ' + rec.learner + '] ' + rec.note, 92);
          ensureSpace(lines.length * 13 + 4);
          lines.forEach(function (ln) {
            drawText(ln, marginX + 6, y, 8.6, false, [0.20, 0.24, 0.32]);
            y -= 13;
          });
          y -= 3;
        });
      }

      pages.push(cmds.join('\n'));
    }

    const objects = [];
    function addObj(body) {
      objects.push(body);
      return objects.length;
    }

    const catalogId = addObj('');
    const pagesId = addObj('');
    const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

    const pageIds = [];
    pages.forEach(function (streamContent, pageIdx) {
      const footerCmd =
        '\n0.45 0.50 0.58 rg\nBT /F1 8 Tf ' +
        marginX + ' 26 Td (MAPLE CONNECT Caregiver Module  |  Page ' +
        (pageIdx + 1) + ' of ' + pages.length + ') Tj ET';
      const fullStream = streamContent + footerCmd;
      const contentId = addObj(
        '<< /Length ' + fullStream.length + ' >>\nstream\n' + fullStream + '\nendstream'
      );
      const pageId = addObj(
        '<< /Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 ' + pageWidth + ' ' + pageHeight + '] ' +
        '/Resources << /Font << /F1 ' + fontRegularId + ' 0 R /F2 ' + fontBoldId + ' 0 R >> >> ' +
        '/Contents ' + contentId + ' 0 R >>'
      );
      pageIds.push(pageId);
    });

    objects[catalogId - 1] = '<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>';
    objects[pagesId - 1] =
      '<< /Type /Pages /Kids [' +
      pageIds.map(function (id) { return id + ' 0 R'; }).join(' ') +
      '] /Count ' + pageIds.length + ' >>';

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach(function (body, index) {
      offsets.push(pdf.length);
      pdf += (index + 1) + ' 0 obj\n' + body + '\nendobj\n';
    });

    const xrefStart = pdf.length;
    pdf += 'xref\n0 ' + (objects.length + 1) + '\n';
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root ' + catalogId + ' 0 R >>\n';
    pdf += 'startxref\n' + xrefStart + '\n%%EOF';

    return pdf;
  }

  function downloadGrowthReportPdf(report) {
    const pdfContent = buildReportPdfBytes(report);
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const filename =
      'MAPLE-CONNECT-' +
      (report.periodType === 'monthly' ? 'Monthly' : 'Weekly') +
      '-Growth-Report-' +
      report.generatedDate +
      '.pdf';

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    return filename;
  }

  global.MAPLE_CONNECT_PDF = {
    buildReportPdfBytes: buildReportPdfBytes,
    downloadGrowthReportPdf: downloadGrowthReportPdf
  };
})(window);
