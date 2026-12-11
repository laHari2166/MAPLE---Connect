(function (global) {
  'use strict';

  function formatOffsetDate(offsetDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + (Number(offsetDays) || 0));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function buildInitialState() {
    return {
      version: '1.1.0',
      caregiver: {
        username: 'GUIDE',
        displayName: 'Caregiver Guide',
        roleTitle: 'Primary Caregiver',
        organization: 'MAPLE CONNECT'
      },
      connections: [],
      activities: [],
      goals: [],
      progressLogs: [],
      observations: []
    };
  }

  global.MAPLE_CONNECT_DEMO = {
    buildInitialState: buildInitialState,
    formatOffsetDate: formatOffsetDate
  };
})(window);
