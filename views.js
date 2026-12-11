(function (global) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    const parts = String(name || 'MC').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function statusBadgeClass(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'completed' || s === 'active' || s === 'achieved') return 'badge-success';
    if (s === 'in progress' || s === 'on track') return 'badge-info';
    if (s === 'pending' || s === 'needs attention') return 'badge-warning';
    if (s === 'rejected') return 'badge-danger';
    if (s === 'paused') return 'badge-neutral';
    return 'badge-neutral';
  }

  function priorityBadgeClass(priority) {
    const p = String(priority || '').toLowerCase();
    if (p === 'high') return 'badge-danger';
    if (p === 'medium') return 'badge-warning';
    return 'badge-neutral';
  }

  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
    connections: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    activities: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    goals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 3 5-6"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };

  function renderEmptyState(title, message, actionHtml) {
    return (
      '<div class="empty-state-box">' +
        '<h4>' + esc(title) + '</h4>' +
        '<p>' + esc(message) + '</p>' +
        (actionHtml ? '<div class="empty-state-actions">' + actionHtml + '</div>' : '') +
      '</div>'
    );
  }

  function renderLoginView(errorMsg) {
    return (
      '<div class="login-shell">' +
        '<div class="login-card">' +
          '<div class="login-brand">' +
            '<img src="./assets/maple-connect-logo.svg" alt="MAPLE CONNECT logo" class="login-logo" />' +
            '<div>' +
              '<span class="brand-kicker">MAPLE CAREGIVER PORTAL</span>' +
              '<h1>MAPLE CONNECT</h1>' +
            '</div>' +
          '</div>' +
          '<p class="login-subtitle">Coordinate learning activities, monitor developmental goals, and export growth reports across your care circle.</p>' +
          '<form id="login-form" class="login-form" novalidate>' +
            '<div class="form-group">' +
              '<label for="login-username">Caregiver Username</label>' +
              '<input id="login-username" name="username" type="text" autocomplete="username" placeholder="Enter GUIDE" required />' +
            '</div>' +
            '<div class="form-group">' +
              '<label for="login-password">Access PIN</label>' +
              '<div class="password-input-wrap">' +
                '<input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter 1234" required />' +
                '<button type="button" class="btn-ghost-sm" id="toggle-pin-btn" data-action="toggle-password">Show</button>' +
              '</div>' +
            '</div>' +
            '<div id="login-error" class="alert-error ' + (errorMsg ? '' : 'hidden') + '" role="alert" aria-live="polite">' + esc(errorMsg || '') + '</div>' +
            '<button type="submit" class="btn btn-primary btn-block" id="login-submit-btn">Sign In to Dashboard</button>' +
          '</form>' +
          '<div class="login-demo-box">' +
            '<div>' +
              '<strong>Demo Credentials</strong>' +
              '<span>Username: <code>GUIDE</code> &middot; PIN: <code>1234</code></span>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="fill-demo-btn" data-action="fill-demo-credentials">Auto-fill</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderDashboardView(ctx) {
    const store = global.MAPLE_CONNECT_STORE;
    const charts = global.MAPLE_CONNECT_CHARTS;
    const stats = store.getDashboardStats(ctx.activeLearner);
    const analytics = store.getProgressAnalytics(7, ctx.activeLearner);
    const state = store.loadState();

    const filteredActivities = ctx.activeLearner === 'All'
      ? state.activities
      : state.activities.filter(function (a) { return a.assignedTo === ctx.activeLearner; });

    const priorityActivities = filteredActivities
      .slice()
      .sort(function (a, b) {
        const order = { Pending: 0, 'In Progress': 1, Completed: 2 };
        return (order[a.status] || 0) - (order[b.status] || 0);
      })
      .slice(0, 5);

    const filteredGoals = (ctx.activeLearner === 'All'
      ? state.goals
      : state.goals.filter(function (g) { return g.learner === ctx.activeLearner; })).slice(0, 4);

    const recentLogs = analytics.recentLogs.slice(0, 5);

    const completedSub = stats.totalActivities > 0
      ? stats.completionRate + '% of ' + stats.totalActivities + ' recorded'
      : 'No activities recorded yet';
    const pendingSub = stats.totalActivities > 0
      ? stats.inProgressActivities + ' in progress &middot; ' + stats.weeklyMinutes + 'm this week'
      : 'Add an activity to start tracking';
    const goalsSub = stats.totalGoals > 0
      ? stats.achievedGoals + ' achieved &middot; ' + stats.avgGoalProgress + '% avg progress'
      : 'No goals created yet';

    return (
      '<section class="view-section">' +
        '<div class="hero-banner">' +
          '<div class="hero-copy">' +
            '<span class="hero-pill">Caregiver Command Center</span>' +
            '<h2>Welcome, ' + esc(ctx.session.displayName) + '</h2>' +
            '<p>' +
              (stats.totalConnections === 0 && stats.totalActivities === 0 && stats.totalGoals === 0
                ? 'Your workspace is ready. Add connections, schedule activities, and set development goals to begin recording real progress.'
                : 'Tracking ' + (ctx.activeLearner === 'All' ? 'all recorded members in your care circle' : esc(ctx.activeLearner)) + ' using genuine saved records.') +
            '</p>' +
            '<div class="hero-actions">' +
              '<button type="button" class="btn btn-primary" data-action="open-activity-modal">' + ICONS.plus + '<span>New Activity</span></button>' +
              '<button type="button" class="btn btn-secondary" data-action="open-connection-modal">' + ICONS.plus + '<span>Add Connection</span></button>' +
              '<button type="button" class="btn btn-secondary" data-action="open-goal-modal">' + ICONS.plus + '<span>Add Goal</span></button>' +
              '<button type="button" class="btn btn-outline" data-route="reports">View Growth Report</button>' +
            '</div>' +
          '</div>' +
          '<div class="hero-art">' +
            '<img src="./assets/care-network-illustration.svg" alt="Caregiver and learner support network illustration" />' +
          '</div>' +
        '</div>' +

        '<div class="kpi-grid">' +
          '<button type="button" class="kpi-card kpi-purple" data-route="connections">' +
            '<span class="kpi-label">Connected Individuals</span>' +
            '<strong class="kpi-value" id="kpi-total-connections">' + stats.totalConnections + '</strong>' +
            '<span class="kpi-sub">' + stats.activeConnections + ' active &middot; ' + stats.pendingConnections + ' pending</span>' +
          '</button>' +
          '<button type="button" class="kpi-card kpi-blue" data-route="activities">' +
            '<span class="kpi-label">Activities Completed</span>' +
            '<strong class="kpi-value" id="kpi-activities-completed">' + stats.completedActivities + '</strong>' +
            '<span class="kpi-sub">' + completedSub + '</span>' +
          '</button>' +
          '<button type="button" class="kpi-card kpi-amber" data-route="activities">' +
            '<span class="kpi-label">Pending Activities</span>' +
            '<strong class="kpi-value" id="kpi-pending-activities">' + stats.pendingActivities + '</strong>' +
            '<span class="kpi-sub">' + pendingSub + '</span>' +
          '</button>' +
          '<button type="button" class="kpi-card kpi-green" data-route="goals">' +
            '<span class="kpi-label">Active Goals</span>' +
            '<strong class="kpi-value" id="kpi-active-goals">' + stats.activeGoals + '</strong>' +
            '<span class="kpi-sub">' + goalsSub + '</span>' +
          '</button>' +
        '</div>' +

        '<div class="dashboard-grid">' +
          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3>Today &amp; Priority Activities</h3>' +
                '<p class="card-subtitle">Check off completed sessions to update dashboard stats immediately</p>' +
              '</div>' +
              '<button type="button" class="btn btn-ghost-sm" data-route="activities">Manage All</button>' +
            '</div>' +
            '<div class="activity-quick-list">' +
              (priorityActivities.length
                ? priorityActivities.map(function (act) {
                    const isDone = act.status === 'Completed';
                    return (
                      '<div class="quick-act-row ' + (isDone ? 'is-done' : '') + '">' +
                        '<label class="check-wrap">' +
                          '<input type="checkbox" data-action="toggle-activity" data-id="' + esc(act.id) + '" ' + (isDone ? 'checked' : '') + ' />' +
                          '<span class="check-custom"></span>' +
                        '</label>' +
                        '<div class="quick-act-body">' +
                          '<div class="quick-act-title">' + esc(act.title) + '</div>' +
                          '<div class="quick-act-meta">' + esc(act.assignedTo) + ' &middot; ' + esc(act.category) + ' &middot; ' + esc(act.frequency) + ' &middot; Due ' + esc(act.scheduledDate) + '</div>' +
                        '</div>' +
                        '<span class="badge ' + statusBadgeClass(act.status) + '">' + esc(act.status) + '</span>' +
                      '</div>'
                    );
                  }).join('')
                : renderEmptyState(
                    'No activities yet',
                    'No activities added yet. Create your first activity.',
                    '<button type="button" class="btn btn-secondary btn-sm" data-action="open-activity-modal">' + ICONS.plus + '<span>Create Activity</span></button>'
                  )) +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3>7-Day Recorded Activity</h3>' +
                '<p class="card-subtitle">Displayed strictly from recorded sessions and completed activities</p>' +
              '</div>' +
              '<button type="button" class="btn btn-ghost-sm" data-route="progress">Full Analytics</button>' +
            '</div>' +
            '<div class="chart-container">' +
              (analytics.hasData
                ? charts.renderWeeklyBarChart(analytics.daily7Days, { compact: true })
                : renderEmptyState(
                    'Waiting for records',
                    'Not enough data yet. Progress tracking will begin as activities are recorded.',
                    ''
                  )) +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3>Goal Milestones Snapshot</h3>' +
                '<p class="card-subtitle">Manual progress tracking for your development goals</p>' +
              '</div>' +
              '<button type="button" class="btn btn-ghost-sm" data-route="goals">All Goals</button>' +
            '</div>' +
            '<div class="goal-snapshot-list">' +
              (filteredGoals.length
                ? filteredGoals.map(function (g) {
                    const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
                    return (
                      '<div class="goal-mini-item">' +
                        '<div class="goal-mini-top">' +
                          '<span class="goal-mini-title">' + esc(g.title) + '</span>' +
                          '<span class="goal-mini-ratio">' + g.currentValue + '/' + g.targetValue + ' ' + esc(g.unit) + ' (' + pct + '%)</span>' +
                        '</div>' +
                        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
                        '<div class="goal-mini-foot">' +
                          '<span class="badge ' + statusBadgeClass(g.status) + '">' + esc(g.status) + '</span>' +
                          '<button type="button" class="btn btn-ghost-sm" data-action="goal-inc" data-id="' + esc(g.id) + '" ' + (g.currentValue >= g.targetValue ? 'disabled' : '') + '>+1 ' + esc(g.unit) + '</button>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join('')
                : renderEmptyState(
                    'No goals created yet',
                    'No goals created yet. Start by adding a development goal.',
                    '<button type="button" class="btn btn-secondary btn-sm" data-action="open-goal-modal">' + ICONS.plus + '<span>Create Goal</span></button>'
                  )) +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header">' +
              '<div>' +
                '<h3>Recent Participation Records</h3>' +
                '<p class="card-subtitle">Live feed of completed activities &amp; manually logged sessions</p>' +
              '</div>' +
              '<button type="button" class="btn btn-ghost-sm" data-action="open-log-modal">+ Log Session</button>' +
            '</div>' +
            '<div class="feed-list">' +
              (recentLogs.length
                ? recentLogs.map(function (log) {
                    const scoreStr = typeof log.engagementScore === 'number' ? ' &middot; Score ' + log.engagementScore + '%' : '';
                    return (
                      '<div class="feed-item">' +
                        '<div class="feed-dot"></div>' +
                        '<div class="feed-body">' +
                          '<div class="feed-title">' + esc(log.note) + '</div>' +
                          '<div class="feed-meta">' + esc(log.date) + ' &middot; ' + esc(log.learner) + ' &middot; ' + esc(log.domain) + ' &middot; ' + log.durationMinutes + 'm' + scoreStr + '</div>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join('')
                : renderEmptyState(
                    'No participation records',
                    'Complete an activity or log a session to record participation here.',
                    '<button type="button" class="btn btn-secondary btn-sm" data-action="open-log-modal">' + ICONS.plus + '<span>Log Session</span></button>'
                  )) +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderConnectionsView(ctx) {
    const state = global.MAPLE_CONNECT_STORE.loadState();
    const search = (ctx.filters.connSearch || '').toLowerCase();
    const roleFilter = ctx.filters.connRole || 'All';

    const list = state.connections.filter(function (c) {
      const matchRole = roleFilter === 'All' || c.role === roleFilter;
      const hay = (c.name + ' ' + c.role + ' ' + c.relationship + ' ' + c.focusArea + ' ' + c.email).toLowerCase();
      const matchSearch = !search || hay.indexOf(search) !== -1;
      return matchRole && matchSearch;
    });

    const roles = ['All', 'Individual / Learner', 'Parent / Caregiver', 'Educator / Tutor', 'Therapist / Specialist', 'Professional'];

    return (
      '<section class="view-section">' +
        '<div class="section-toolbar">' +
          '<div class="toolbar-filters">' +
            '<input type="search" id="conn-search-input" class="input-control" placeholder="Search connections by name, role, or focus..." value="' + esc(ctx.filters.connSearch || '') + '" />' +
            '<select id="conn-role-filter" class="input-control">' +
              roles.map(function (r) {
                return '<option value="' + esc(r) + '" ' + (roleFilter === r ? 'selected' : '') + '>' + esc(r === 'All' ? 'All Roles' : r) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="open-connection-modal">' + ICONS.plus + '<span>Add Connection</span></button>' +
        '</div>' +

        (state.connections.length === 0
          ? '<div class="card">' +
              renderEmptyState(
                'Your Care Network is Empty',
                'No connections yet. Add someone to begin your care network.',
                '<button type="button" class="btn btn-primary" data-action="open-connection-modal">' + ICONS.plus + '<span>Add First Connection</span></button>'
              ) +
            '</div>'
          : '<div class="cards-grid">' +
              (list.length
                ? list.map(function (c) {
                    const isPending = c.status === 'Pending';
                    const statusActionLabel = c.status === 'Active' ? 'Pause' : 'Activate';
                    return (
                      '<article class="card entity-card">' +
                        '<div class="entity-card-top">' +
                          '<div class="avatar-circle">' + esc(initials(c.name)) + '</div>' +
                          '<div class="entity-head">' +
                            '<h3>' + esc(c.name) + '</h3>' +
                            '<span class="entity-sub">' + esc(c.role) + (c.relationship ? ' &middot; ' + esc(c.relationship) : '') + '</span>' +
                          '</div>' +
                          '<span class="badge ' + statusBadgeClass(c.status) + '">' + esc(c.status) + '</span>' +
                        '</div>' +
                        '<div class="entity-details">' +
                          (c.focusArea ? '<div><strong>Focus Area:</strong> ' + esc(c.focusArea) + '</div>' : '') +
                          (c.email ? '<div><strong>Email:</strong> ' + esc(c.email) + '</div>' : '') +
                          (c.phone ? '<div><strong>Phone:</strong> ' + esc(c.phone) + '</div>' : '') +
                          (c.notes ? '<p class="entity-notes">' + esc(c.notes) + '</p>' : '') +
                        '</div>' +
                        '<div class="entity-actions">' +
                          (isPending
                            ? '<button type="button" class="btn btn-primary btn-sm" data-action="accept-connection" data-id="' + esc(c.id) + '">Accept</button>' +
                              '<button type="button" class="btn btn-outline btn-sm" data-action="reject-connection" data-id="' + esc(c.id) + '">Reject</button>'
                            : '<button type="button" class="btn btn-secondary btn-sm" data-action="cycle-connection-status" data-id="' + esc(c.id) + '">' + statusActionLabel + '</button>') +
                          '<button type="button" class="btn btn-outline btn-sm" data-action="edit-connection" data-id="' + esc(c.id) + '">Edit</button>' +
                          '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="delete-connection" data-id="' + esc(c.id) + '">Remove</button>' +
                        '</div>' +
                      '</article>'
                    );
                  }).join('')
                : '<div class="card empty-card"><p>No connections match your current search or filter.</p></div>') +
            '</div>') +
      '</section>'
    );
  }

  function renderActivitiesView(ctx) {
    const store = global.MAPLE_CONNECT_STORE;
    const state = store.loadState();
    const search = (ctx.filters.actSearch || '').toLowerCase();
    const statusFilter = ctx.filters.actStatus || 'All';
    const categoryFilter = ctx.filters.actCategory || 'All';
    const allDomains = store.getAllDomains(state);

    const baseList = ctx.activeLearner === 'All'
      ? state.activities
      : state.activities.filter(function (a) { return a.assignedTo === ctx.activeLearner; });

    const list = baseList.filter(function (a) {
      const matchStatus = statusFilter === 'All' || a.status === statusFilter;
      const matchCat = categoryFilter === 'All' || a.category === categoryFilter;
      const hay = (a.title + ' ' + a.assignedTo + ' ' + a.category + ' ' + a.frequency + ' ' + a.notes).toLowerCase();
      const matchSearch = !search || hay.indexOf(search) !== -1;
      return matchStatus && matchCat && matchSearch;
    });

    const completedCount = baseList.filter(function (a) { return a.status === 'Completed'; }).length;
    const pendingCount = baseList.filter(function (a) { return a.status === 'Pending'; }).length;
    const inProgCount = baseList.filter(function (a) { return a.status === 'In Progress'; }).length;

    return (
      '<section class="view-section">' +
        '<div class="summary-strip">' +
          '<span class="pill-stat">Total: <strong>' + baseList.length + '</strong></span>' +
          '<span class="pill-stat pill-success">Completed: <strong>' + completedCount + '</strong></span>' +
          '<span class="pill-stat pill-info">In Progress: <strong>' + inProgCount + '</strong></span>' +
          '<span class="pill-stat pill-warning">Pending: <strong>' + pendingCount + '</strong></span>' +
        '</div>' +

        '<div class="section-toolbar">' +
          '<div class="toolbar-filters">' +
            '<input type="search" id="act-search-input" class="input-control" placeholder="Search activities..." value="' + esc(ctx.filters.actSearch || '') + '" />' +
            '<select id="act-status-filter" class="input-control">' +
              ['All', 'Pending', 'In Progress', 'Completed'].map(function (s) {
                return '<option value="' + esc(s) + '" ' + (statusFilter === s ? 'selected' : '') + '>' + esc(s === 'All' ? 'All Statuses' : s) + '</option>';
              }).join('') +
            '</select>' +
            '<select id="act-category-filter" class="input-control">' +
              ['All'].concat(allDomains).map(function (cat) {
                return '<option value="' + esc(cat) + '" ' + (categoryFilter === cat ? 'selected' : '') + '>' + esc(cat === 'All' ? 'All Categories' : cat) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="open-activity-modal">' + ICONS.plus + '<span>Add Activity</span></button>' +
        '</div>' +

        (baseList.length === 0
          ? '<div class="card">' +
              renderEmptyState(
                'No Activities Scheduled',
                'No activities added yet. Create your first activity.',
                '<button type="button" class="btn btn-primary" data-action="open-activity-modal">' + ICONS.plus + '<span>Create First Activity</span></button>'
              ) +
            '</div>'
          : '<div class="activities-stack">' +
              (list.length
                ? list.map(function (a) {
                    const isDone = a.status === 'Completed';
                    const scoreMeta = typeof a.score === 'number' ? ' &middot; <span>Score: ' + a.score + '%</span>' : '';
                    return (
                      '<article class="card activity-card ' + (isDone ? 'is-completed' : '') + '">' +
                        '<div class="activity-main">' +
                          '<label class="check-wrap">' +
                            '<input type="checkbox" data-action="toggle-activity" data-id="' + esc(a.id) + '" ' + (isDone ? 'checked' : '') + ' />' +
                            '<span class="check-custom"></span>' +
                          '</label>' +
                          '<div class="activity-info">' +
                            '<div class="activity-title-row">' +
                              '<h3>' + esc(a.title) + '</h3>' +
                              '<span class="badge ' + statusBadgeClass(a.status) + '">' + esc(a.status) + '</span>' +
                              '<span class="badge ' + priorityBadgeClass(a.priority) + '">' + esc(a.priority) + ' Priority</span>' +
                            '</div>' +
                            '<div class="activity-meta">' +
                              '<span>Assigned: <strong>' + esc(a.assignedTo) + '</strong></span> &middot; ' +
                              '<span>' + esc(a.category) + '</span> &middot; ' +
                              '<span>Frequency: ' + esc(a.frequency || 'One-time') + '</span> &middot; ' +
                              '<span>Due: ' + esc(a.scheduledDate) + '</span> &middot; ' +
                              '<span>' + a.duration + ' mins</span>' +
                              scoreMeta +
                            '</div>' +
                            (a.notes ? '<p class="activity-notes">' + esc(a.notes) + '</p>' : '') +
                          '</div>' +
                        '</div>' +
                        '<div class="activity-actions">' +
                          '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-activity-btn" data-id="' + esc(a.id) + '">' + (isDone ? 'Reopen' : 'Mark Complete') + '</button>' +
                          '<button type="button" class="btn btn-outline btn-sm" data-action="edit-activity" data-id="' + esc(a.id) + '">Edit</button>' +
                          '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="delete-activity" data-id="' + esc(a.id) + '">Delete</button>' +
                        '</div>' +
                      '</article>'
                    );
                  }).join('')
                : '<div class="card empty-card"><p>No activities match your current filter.</p></div>') +
            '</div>') +
      '</section>'
    );
  }

  function renderGoalsView(ctx) {
    const store = global.MAPLE_CONNECT_STORE;
    const state = store.loadState();
    const domainFilter = ctx.filters.goalDomain || 'All';
    const statusFilter = ctx.filters.goalStatus || 'All';
    const allDomains = store.getAllDomains(state);

    const baseList = ctx.activeLearner === 'All'
      ? state.goals
      : state.goals.filter(function (g) { return g.learner === ctx.activeLearner; });

    const list = baseList.filter(function (g) {
      const matchDomain = domainFilter === 'All' || g.domain === domainFilter;
      const matchStatus = statusFilter === 'All' || g.status === statusFilter;
      return matchDomain && matchStatus;
    });

    return (
      '<section class="view-section">' +
        '<div class="section-toolbar">' +
          '<div class="toolbar-filters">' +
            '<select id="goal-domain-filter" class="input-control">' +
              ['All'].concat(allDomains).map(function (d) {
                return '<option value="' + esc(d) + '" ' + (domainFilter === d ? 'selected' : '') + '>' + esc(d === 'All' ? 'All Development Areas' : d) + '</option>';
              }).join('') +
            '</select>' +
            '<select id="goal-status-filter" class="input-control">' +
              ['All', 'On Track', 'Needs Attention', 'Achieved'].map(function (s) {
                return '<option value="' + esc(s) + '" ' + (statusFilter === s ? 'selected' : '') + '>' + esc(s === 'All' ? 'All Goal Statuses' : s) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="open-goal-modal">' + ICONS.plus + '<span>Create Goal</span></button>' +
        '</div>' +

        (baseList.length === 0
          ? '<div class="card">' +
              renderEmptyState(
                'No Development Goals Yet',
                'No goals created yet. Start by adding a development goal.',
                '<button type="button" class="btn btn-primary" data-action="open-goal-modal">' + ICONS.plus + '<span>Add Development Goal</span></button>'
              ) +
            '</div>'
          : '<div class="cards-grid">' +
              (list.length
                ? list.map(function (g) {
                    const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
                    const isAchieved = g.status === 'Achieved';
                    return (
                      '<article class="card goal-card">' +
                        '<div class="goal-card-top">' +
                          '<span class="badge badge-domain">' + esc(g.domain) + '</span>' +
                          '<span class="badge ' + statusBadgeClass(g.status) + '">' + esc(g.status) + '</span>' +
                        '</div>' +
                        '<h3 class="goal-title">' + esc(g.title) + '</h3>' +
                        '<div class="goal-meta">Participant: <strong>' + esc(g.learner) + '</strong> &middot; Target Date: ' + esc(g.targetDate) + '</div>' +
                        '<div class="goal-progress-block">' +
                          '<div class="goal-progress-labels">' +
                            '<span><strong>' + g.currentValue + '</strong> / ' + g.targetValue + ' ' + esc(g.unit) + '</span>' +
                            '<strong>' + pct + '%</strong>' +
                          '</div>' +
                          '<div class="progress-track progress-track-lg"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
                          '<div class="goal-step-controls">' +
                            '<button type="button" class="btn btn-outline btn-sm" data-action="goal-dec" data-id="' + esc(g.id) + '" ' + (g.currentValue <= 0 ? 'disabled' : '') + '>-1</button>' +
                            '<input type="range" min="0" max="' + g.targetValue + '" value="' + Math.min(g.targetValue, g.currentValue) + '" class="goal-slider" data-action="goal-slider" data-id="' + esc(g.id) + '" aria-label="Progress slider for ' + esc(g.title) + '" />' +
                            '<button type="button" class="btn btn-secondary btn-sm" data-action="goal-inc" data-id="' + esc(g.id) + '" ' + (g.currentValue >= g.targetValue ? 'disabled' : '') + '>+1</button>' +
                          '</div>' +
                        '</div>' +
                        (g.notes ? '<p class="entity-notes">' + esc(g.notes) + '</p>' : '') +
                        '<div class="entity-actions">' +
                          (!isAchieved
                            ? '<button type="button" class="btn btn-secondary btn-sm" data-action="mark-goal-achieved" data-id="' + esc(g.id) + '">Mark Achieved</button>'
                            : '') +
                          '<button type="button" class="btn btn-outline btn-sm" data-action="edit-goal" data-id="' + esc(g.id) + '">Edit</button>' +
                          '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="delete-goal" data-id="' + esc(g.id) + '">Delete</button>' +
                        '</div>' +
                      '</article>'
                    );
                  }).join('')
                : '<div class="card empty-card"><p>No development goals match your current filter.</p></div>') +
            '</div>') +
      '</section>'
    );
  }

  function renderProgressView(ctx) {
    const store = global.MAPLE_CONNECT_STORE;
    const charts = global.MAPLE_CONNECT_CHARTS;
    const range = ctx.filters.progressRange || '30';
    const analytics = store.getProgressAnalytics(range, ctx.activeLearner);
    const activeBreakdown = analytics.domainBreakdown.filter(function (d) {
      return d.sessions > 0 || d.totalActivities > 0 || d.goalProgress !== null;
    });

    return (
      '<section class="view-section">' +
        '<div class="section-toolbar">' +
          '<div class="segmented-control" role="group" aria-label="Progress time range">' +
            '<button type="button" class="seg-btn ' + (range === '7' ? 'active' : '') + '" data-action="set-progress-range" data-range="7">Last 7 Days</button>' +
            '<button type="button" class="seg-btn ' + (range === '30' ? 'active' : '') + '" data-action="set-progress-range" data-range="30">Last 30 Days</button>' +
            '<button type="button" class="seg-btn ' + (range === 'all' ? 'active' : '') + '" data-action="set-progress-range" data-range="all">All Recorded</button>' +
          '</div>' +
          '<button type="button" class="btn btn-primary" data-action="open-log-modal">' + ICONS.plus + '<span>Log Session Data</span></button>' +
        '</div>' +

        (!analytics.hasData
          ? '<div class="card">' +
              renderEmptyState(
                'Progress Tracking Ready',
                'Not enough data yet. Progress tracking will begin as activities are recorded.',
                '<button type="button" class="btn btn-primary" data-action="open-log-modal">' + ICONS.plus + '<span>Log Participation Session</span></button>' +
                '<button type="button" class="btn btn-outline" data-route="activities">Go to Activities</button>'
              ) +
            '</div>'
          : '<div class="kpi-grid">' +
              '<div class="kpi-card kpi-purple static">' +
                '<span class="kpi-label">Recorded Sessions</span>' +
                '<strong class="kpi-value">' + analytics.totalSessions + '</strong>' +
                '<span class="kpi-sub">In selected range</span>' +
              '</div>' +
              '<div class="kpi-card kpi-blue static">' +
                '<span class="kpi-label">Total Active Time</span>' +
                '<strong class="kpi-value">' + analytics.totalMinutes + ' mins</strong>' +
                '<span class="kpi-sub">Actual recorded duration</span>' +
              '</div>' +
              '<div class="kpi-card kpi-green static">' +
                '<span class="kpi-label">Avg Participation Score</span>' +
                '<strong class="kpi-value">' + (analytics.avgScore !== null ? analytics.avgScore + '%' : 'N/A') + '</strong>' +
                '<span class="kpi-sub">' + (analytics.avgScore !== null ? 'From scored sessions' : 'No scores entered yet') + '</span>' +
              '</div>' +
              '<div class="kpi-card kpi-amber static">' +
                '<span class="kpi-label">Consistency Streak</span>' +
                '<strong class="kpi-value">' + analytics.streakDays + ' days</strong>' +
                '<span class="kpi-sub">Consecutive recorded days</span>' +
              '</div>' +
            '</div>' +

            '<div class="dashboard-grid">' +
              '<div class="card">' +
                '<div class="card-header">' +
                  '<div><h3>Daily Minutes (Last 7 Days)</h3><p class="card-subtitle">Calculated from completed activities and logged sessions</p></div>' +
                '</div>' +
                '<div class="chart-container">' + charts.renderWeeklyBarChart(analytics.daily7Days) + '</div>' +
              '</div>' +

              '<div class="card">' +
                '<div class="card-header">' +
                  '<div><h3>Recorded Score Trend</h3><p class="card-subtitle">Plotted only from sessions with recorded participation scores</p></div>' +
                '</div>' +
                '<div class="chart-container">' + charts.renderTrendLineChart(analytics.trendPoints) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="dashboard-grid">' +
              '<div class="card">' +
                '<div class="card-header">' +
                  '<div><h3>Development Area Distribution</h3><p class="card-subtitle">Share of recorded minutes across development areas</p></div>' +
                '</div>' +
                charts.renderDomainDonutChart(analytics.domainBreakdown) +
              '</div>' +

              '<div class="card">' +
                '<div class="card-header">' +
                  '<div><h3>Area Performance Summary</h3><p class="card-subtitle">Recorded sessions, minutes, scores, and goal averages</p></div>' +
                '</div>' +
                '<div class="table-scroll">' +
                  '<table class="data-table">' +
                    '<thead><tr><th>Development Area</th><th>Sessions</th><th>Time</th><th>Avg Score</th><th>Goal %</th></tr></thead>' +
                    '<tbody>' +
                      (activeBreakdown.length
                        ? activeBreakdown.map(function (d) {
                            return (
                              '<tr>' +
                                '<td><span class="table-dot" style="background:' + esc(d.color) + '"></span>' + esc(d.domain) + '</td>' +
                                '<td>' + d.sessions + '</td>' +
                                '<td>' + d.minutes + 'm</td>' +
                                '<td>' + (d.avgScore !== null ? d.avgScore + '%' : '&mdash;') + '</td>' +
                                '<td>' + (d.goalProgress !== null ? d.goalProgress + '%' : '&mdash;') + '</td>' +
                              '</tr>'
                            );
                          }).join('')
                        : '<tr><td colspan="5" class="empty-cell">No domain data recorded yet.</td></tr>') +
                    '</tbody>' +
                  '</table>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="card">' +
              '<div class="card-header">' +
                '<div><h3>Participation &amp; Session Records (' + analytics.recentLogs.length + ')</h3><p class="card-subtitle">Every chart above computes exclusively from these saved records</p></div>' +
              '</div>' +
              '<div class="table-scroll">' +
                '<table class="data-table">' +
                  '<thead><tr><th>Date</th><th>Participant</th><th>Development Area</th><th>Duration</th><th>Score</th><th>Session Note</th><th>Action</th></tr></thead>' +
                  '<tbody>' +
                    analytics.recentLogs.map(function (l) {
                      return (
                        '<tr>' +
                          '<td>' + esc(l.date) + '</td>' +
                          '<td>' + esc(l.learner) + '</td>' +
                          '<td>' + esc(l.domain) + '</td>' +
                          '<td>' + l.durationMinutes + ' mins</td>' +
                          '<td>' + (typeof l.engagementScore === 'number' ? '<strong>' + l.engagementScore + '%</strong>' : '&mdash;') + '</td>' +
                          '<td>' + esc(l.note) + '</td>' +
                          '<td>' +
                            (l.activityId
                              ? '<span class="muted-tag">Activity-linked</span>'
                              : '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="delete-log" data-id="' + esc(l.id) + '">Remove</button>') +
                          '</td>' +
                        '</tr>'
                      );
                    }).join('') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
            '</div>') +
      '</section>'
    );
  }

  function renderReportsView(ctx) {
    const store = global.MAPLE_CONNECT_STORE;
    const period = ctx.filters.reportPeriod || 'weekly';
    const report = store.getReportData(period, ctx.activeLearner);

    return (
      '<section class="view-section">' +
        '<div class="section-toolbar no-print">' +
          '<div class="segmented-control" role="group" aria-label="Report period">' +
            '<button type="button" id="report-weekly-btn" class="seg-btn ' + (period === 'weekly' ? 'active' : '') + '" data-action="set-report-period" data-period="weekly">Weekly Report (7 Days)</button>' +
            '<button type="button" id="report-monthly-btn" class="seg-btn ' + (period === 'monthly' ? 'active' : '') + '" data-action="set-report-period" data-period="monthly">Monthly Report (30 Days)</button>' +
          '</div>' +
          '<div class="toolbar-actions">' +
            '<button type="button" class="btn btn-secondary" data-action="open-observation-modal">' + ICONS.plus + '<span>Add Observation / Recommendation</span></button>' +
            '<button type="button" class="btn btn-outline" id="print-report-btn" data-action="print-report">' + ICONS.print + '<span>Print Report</span></button>' +
            '<button type="button" class="btn btn-primary" id="download-pdf-btn" data-action="download-pdf">' + ICONS.download + '<span>Download PDF</span></button>' +
          '</div>' +
        '</div>' +

        '<article class="report-sheet card" id="printable-report-sheet">' +
          '<header class="report-header">' +
            '<div class="report-brand">' +
              '<img src="./assets/maple-connect-logo.svg" alt="MAPLE CONNECT" class="report-logo" />' +
              '<div>' +
                '<span class="brand-kicker">MAPLE CONNECT &middot; GROWTH SUMMARY</span>' +
                '<h2 id="report-heading">' + esc(report.periodLabel) + '</h2>' +
                '<p class="report-meta">Period: <strong>' + esc(report.dateRangeText) + '</strong> &middot; Scope: <strong>' + esc(report.learnerFilter) + '</strong> &middot; Caregiver: <strong>' + esc(report.caregiverName) + ' (' + esc(report.caregiverUsername) + ')</strong></p>' +
              '</div>' +
            '</div>' +
            '<div class="report-date-badge">' +
              '<span>Generated</span>' +
              '<strong>' + esc(report.generatedDate) + '</strong>' +
            '</div>' +
          '</header>' +

          (!report.hasRecords
            ? renderEmptyState(
                'No Records Collected Yet',
                'Your growth report will become available once sufficient records are collected.',
                '<button type="button" class="btn btn-primary btn-sm no-print" data-action="open-activity-modal">' + ICONS.plus + '<span>Add Activity</span></button>' +
                '<button type="button" class="btn btn-secondary btn-sm no-print" data-action="open-goal-modal">' + ICONS.plus + '<span>Create Goal</span></button>' +
                '<button type="button" class="btn btn-outline btn-sm no-print" data-action="open-observation-modal">' + ICONS.plus + '<span>Add Observation</span></button>'
              )
            : '<div class="report-kpi-row">' +
                '<div class="report-kpi">' +
                  '<span>Activities Completed</span>' +
                  '<strong id="rep-completed">' + report.completedActivitiesInPeriod + '</strong>' +
                  '<small>' + (report.completionRate !== null ? report.completionRate + '% completion rate' : 'No activities scheduled') + '</small>' +
                '</div>' +
                '<div class="report-kpi">' +
                  '<span>Activities Pending</span>' +
                  '<strong id="rep-pending">' + report.pendingActivitiesInPeriod + '</strong>' +
                  '<small>' + report.overduePending.length + ' overdue</small>' +
                '</div>' +
                '<div class="report-kpi">' +
                  '<span>Participation Records</span>' +
                  '<strong id="rep-minutes">' + report.totalMinutes + ' mins</strong>' +
                  '<small>' + report.totalSessions + ' session(s)' + (report.avgScore !== null ? ' &middot; ' + report.avgScore + '% avg score' : '') + '</small>' +
                '</div>' +
                '<div class="report-kpi">' +
                  '<span>Goals &amp; Achievements</span>' +
                  '<strong id="rep-goals">' + (report.avgGoalPct !== null ? report.avgGoalPct + '%' : 'N/A') + '</strong>' +
                  '<small>' + report.achievedGoals + ' of ' + report.totalGoals + ' achieved</small>' +
                '</div>' +
              '</div>' +

              '<div class="report-section">' +
                '<h3>Activities Completed (' + report.completedList.length + ') &amp; Pending (' + report.pendingList.length + ')</h3>' +
                ((report.completedList.length || report.pendingList.length)
                  ? '<div class="table-scroll"><table class="data-table">' +
                      '<thead><tr><th>Activity</th><th>Participant</th><th>Category</th><th>Frequency</th><th>Due / Completed</th><th>Status</th></tr></thead>' +
                      '<tbody>' +
                        report.completedList.concat(report.pendingList).map(function (a) {
                          return (
                            '<tr>' +
                              '<td>' + esc(a.title) + '</td>' +
                              '<td>' + esc(a.assignedTo) + '</td>' +
                              '<td>' + esc(a.category) + '</td>' +
                              '<td>' + esc(a.frequency || 'One-time') + '</td>' +
                              '<td>' + esc(a.status === 'Completed' ? (a.completedDate || a.scheduledDate) : a.scheduledDate) + '</td>' +
                              '<td><span class="badge ' + statusBadgeClass(a.status) + '">' + esc(a.status) + '</span></td>' +
                            '</tr>'
                          );
                        }).join('') +
                      '</tbody></table></div>'
                  : '<p class="empty-note">No activities recorded in this period.</p>') +
              '</div>' +

              '<div class="report-section">' +
                '<h3>Participation Records (' + report.logs.length + ')</h3>' +
                (report.logs.length
                  ? '<div class="table-scroll"><table class="data-table">' +
                      '<thead><tr><th>Date</th><th>Participant</th><th>Development Area</th><th>Duration</th><th>Score</th><th>Note</th></tr></thead>' +
                      '<tbody>' +
                        report.logs.map(function (l) {
                          return (
                            '<tr>' +
                              '<td>' + esc(l.date) + '</td>' +
                              '<td>' + esc(l.learner) + '</td>' +
                              '<td>' + esc(l.domain) + '</td>' +
                              '<td>' + l.durationMinutes + 'm</td>' +
                              '<td>' + (typeof l.engagementScore === 'number' ? l.engagementScore + '%' : '&mdash;') + '</td>' +
                              '<td>' + esc(l.note) + '</td>' +
                            '</tr>'
                          );
                        }).join('') +
                      '</tbody></table></div>'
                  : '<p class="empty-note">No participation sessions recorded in this period.</p>') +
              '</div>' +

              '<div class="report-section">' +
                '<h3>Development Goal Progress &amp; Achievements (' + report.goals.length + ')</h3>' +
                (report.goals.length
                  ? '<div class="report-goals-list">' +
                      report.goals.map(function (g) {
                        const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
                        return (
                          '<div class="report-goal-row">' +
                            '<div>' +
                              '<strong>' + esc(g.title) + '</strong>' +
                              '<div class="report-goal-sub">' + esc(g.learner) + ' &middot; ' + esc(g.domain) + ' &middot; Target: ' + esc(g.targetDate) + '</div>' +
                            '</div>' +
                            '<div class="report-goal-right">' +
                              '<span>' + g.currentValue + '/' + g.targetValue + ' ' + esc(g.unit) + ' (' + pct + '%)</span>' +
                              '<span class="badge ' + statusBadgeClass(g.status) + '">' + esc(g.status) + '</span>' +
                            '</div>' +
                          '</div>'
                        );
                      }).join('') +
                    '</div>'
                  : '<p class="empty-note">No development goals created yet.</p>') +
              '</div>' +

              '<div class="report-section">' +
                '<h3>Areas Requiring Attention</h3>' +
                ((report.attentionGoals.length || report.overduePending.length)
                  ? '<ul class="insights-list">' +
                      report.attentionGoals.map(function (g) {
                        return '<li>Goal marked <strong>Needs Attention</strong>: ' + esc(g.title) + ' (' + g.currentValue + '/' + g.targetValue + ' ' + esc(g.unit) + ')</li>';
                      }).join('') +
                      report.overduePending.map(function (a) {
                        return '<li>Overdue pending activity: <strong>' + esc(a.title) + '</strong> (Due ' + esc(a.scheduledDate) + ', Assigned: ' + esc(a.assignedTo) + ')</li>';
                      }).join('') +
                    '</ul>'
                  : '<p class="empty-note">No goals marked Needs Attention and no overdue pending activities.</p>') +
              '</div>' +

              '<div class="report-section">' +
                '<div class="report-subhead">' +
                  '<h3>Caregiver Observations (' + report.caregiverObservations.length + ')</h3>' +
                '</div>' +
                (report.caregiverObservations.length
                  ? '<div class="obs-list">' +
                      report.caregiverObservations.map(function (o) {
                        return (
                          '<div class="obs-item">' +
                            '<div>' +
                              '<div class="obs-meta"><strong>' + esc(o.author) + '</strong> &middot; ' + esc(o.learner) + ' &middot; ' + esc(o.date) + '</div>' +
                              '<p>' + esc(o.note) + '</p>' +
                            '</div>' +
                            '<button type="button" class="btn btn-danger-ghost btn-sm no-print" data-action="delete-observation" data-id="' + esc(o.id) + '">Remove</button>' +
                          '</div>'
                        );
                      }).join('') +
                    '</div>'
                  : '<p class="empty-note">No caregiver observations entered yet.</p>') +
              '</div>' +

              '<div class="report-section">' +
                '<div class="report-subhead">' +
                  '<h3>Professional Recommendations (' + report.professionalRecommendations.length + ')</h3>' +
                '</div>' +
                (report.professionalRecommendations.length
                  ? '<div class="obs-list">' +
                      report.professionalRecommendations.map(function (o) {
                        return (
                          '<div class="obs-item">' +
                            '<div>' +
                              '<div class="obs-meta"><strong>' + esc(o.author) + '</strong> &middot; ' + esc(o.learner) + ' &middot; ' + esc(o.date) + '</div>' +
                              '<p>' + esc(o.note) + '</p>' +
                            '</div>' +
                            '<button type="button" class="btn btn-danger-ghost btn-sm no-print" data-action="delete-observation" data-id="' + esc(o.id) + '">Remove</button>' +
                          '</div>'
                        );
                      }).join('') +
                    '</div>'
                  : '<p class="empty-note">No professional recommendations entered yet.</p>') +
              '</div>') +
        '</article>' +
      '</section>'
    );
  }

  function renderAppShell(ctx) {
    const store = global.MAPLE_CONNECT_STORE;
    const state = store.loadState();
    const learners = store.getLearnerNames(state);

    const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: ICONS.dashboard },
      { id: 'connections', label: 'My Connections', icon: ICONS.connections },
      { id: 'activities', label: 'Activities', icon: ICONS.activities },
      { id: 'goals', label: 'Development Goals', icon: ICONS.goals },
      { id: 'progress', label: 'Progress', icon: ICONS.progress },
      { id: 'reports', label: 'Growth Reports', icon: ICONS.reports }
    ];

    const routeMeta = {
      dashboard: { title: 'Caregiver Dashboard', sub: 'Live overview of connections, activities, and goals' },
      connections: { title: 'My Connections', sub: 'Add individuals, caregivers, and professionals; accept or reject requests' },
      activities: { title: 'Activities & Routines', sub: 'Schedule activities with frequencies, due dates, and completion tracking' },
      goals: { title: 'Development Goals', sub: 'Create development goals, set target dates, and track manual progress' },
      progress: { title: 'Progress Tracking', sub: 'Charts and metrics computed exclusively from saved activity records' },
      reports: { title: 'Growth Reports', sub: 'Weekly and monthly reports from real records with print and PDF export' }
    };

    const meta = routeMeta[ctx.route] || routeMeta.dashboard;
    let bodyHtml = '';
    if (ctx.route === 'connections') bodyHtml = renderConnectionsView(ctx);
    else if (ctx.route === 'activities') bodyHtml = renderActivitiesView(ctx);
    else if (ctx.route === 'goals') bodyHtml = renderGoalsView(ctx);
    else if (ctx.route === 'progress') bodyHtml = renderProgressView(ctx);
    else if (ctx.route === 'reports') bodyHtml = renderReportsView(ctx);
    else bodyHtml = renderDashboardView(ctx);

    return (
      '<div class="app-shell ' + (ctx.sidebarOpen ? 'sidebar-open' : '') + '">' +
        '<div class="sidebar-backdrop" data-action="close-sidebar"></div>' +
        '<aside class="sidebar" aria-label="Main navigation">' +
          '<div class="sidebar-brand">' +
            '<img src="./assets/maple-connect-logo.svg" alt="MAPLE CONNECT" class="sidebar-logo" />' +
            '<div>' +
              '<div class="sidebar-title">MAPLE</div>' +
              '<div class="sidebar-tag">CONNECT</div>' +
            '</div>' +
          '</div>' +

          '<nav class="sidebar-nav">' +
            navItems.map(function (item) {
              const active = ctx.route === item.id;
              return (
                '<button type="button" class="nav-btn ' + (active ? 'active' : '') + '" data-route="' + item.id + '" aria-current="' + (active ? 'page' : 'false') + '">' +
                  '<span class="nav-icon">' + item.icon + '</span>' +
                  '<span>' + esc(item.label) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</nav>' +

          '<div class="sidebar-footer">' +
            '<div class="caregiver-badge">' +
              '<img src="./assets/caregiver-avatar.svg" alt="Caregiver avatar" class="caregiver-avatar" />' +
              '<div>' +
                '<div class="caregiver-name">' + esc(ctx.session.displayName) + '</div>' +
                '<div class="caregiver-role">ID: ' + esc(ctx.session.username) + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-logout" id="logout-btn" data-action="logout">' + ICONS.logout + '<span>Logout</span></button>' +
          '</div>' +
        '</aside>' +

        '<div class="main-column">' +
          '<header class="topbar no-print">' +
            '<div class="topbar-left">' +
              '<button type="button" class="icon-btn mobile-menu-btn" data-action="toggle-sidebar" aria-label="Open navigation menu">' + ICONS.menu + '</button>' +
              '<div>' +
                '<h1 class="page-title">' + esc(meta.title) + '</h1>' +
                '<p class="page-subtitle">' + esc(meta.sub) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="topbar-controls">' +
              '<label class="sr-only" for="global-learner-filter">Filter by participant</label>' +
              '<select id="global-learner-filter" class="input-control learner-select" title="Filter workspace by connected participant">' +
                '<option value="All" ' + (ctx.activeLearner === 'All' ? 'selected' : '') + '>All Participants</option>' +
                learners.map(function (name) {
                  return '<option value="' + esc(name) + '" ' + (ctx.activeLearner === name ? 'selected' : '') + '>' + esc(name) + '</option>';
                }).join('') +
              '</select>' +
              '<button type="button" class="btn btn-outline btn-sm ' + (ctx.prefs.dyslexiaMode ? 'is-toggled' : '') + '" data-action="toggle-dyslexia" title="Toggle dyslexia-friendly spacing">Aa Reading</button>' +
              '<button type="button" class="icon-btn" data-action="toggle-theme" title="Toggle light/dark theme" aria-label="Toggle theme">' + ICONS.sun + '</button>' +
              '<button type="button" class="btn btn-ghost-sm" id="reset-demo-btn" data-action="reset-demo" title="Clear saved records and restore clean initial state">Reset Demo</button>' +
            '</div>' +
          '</header>' +

          '<main class="page-content" id="page-content">' +
            bodyHtml +
          '</main>' +
        '</div>' +
      '</div>'
    );
  }

  function renderParticipantOptions(participants, selectedValue) {
    const opts = ['Self / General'].concat(participants);
    if (selectedValue && opts.indexOf(selectedValue) === -1) {
      opts.push(selectedValue);
    }
    return opts.map(function (name) {
      return '<option value="' + esc(name) + '" ' + (selectedValue === name ? 'selected' : '') + '>' + esc(name) + '</option>';
    }).join('');
  }

  function renderDomainOptions(domains, selectedValue) {
    const list = domains.slice();
    if (selectedValue && list.indexOf(selectedValue) === -1) {
      list.push(selectedValue);
    }
    return (
      list.map(function (d) {
        return '<option value="' + esc(d) + '" ' + (selectedValue === d ? 'selected' : '') + '>' + esc(d) + '</option>';
      }).join('') +
      '<option value="__custom__">+ Custom Development Area...</option>'
    );
  }

  function renderModal(modalSpec) {
    if (!modalSpec) return '';
    const store = global.MAPLE_CONNECT_STORE;
    const state = store.loadState();
    const participants = store.getLearnerNames(state);
    const domains = store.getAllDomains(state);
    const today = store.todayISO();

    if (modalSpec.type === 'connection') {
      const item = modalSpec.item || {
        name: '',
        role: 'Individual / Learner',
        relationship: '',
        email: '',
        phone: '',
        status: 'Active',
        focusArea: '',
        notes: ''
      };
      const isEdit = Boolean(modalSpec.item);
      return (
        '<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
          '<div class="modal-card">' +
            '<div class="modal-header">' +
              '<h3 id="modal-title">' + (isEdit ? 'Edit Connection' : 'Add New Connection') + '</h3>' +
              '<button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">&times;</button>' +
            '</div>' +
            '<form id="connection-form" class="modal-form" data-id="' + esc(isEdit ? item.id : '') + '">' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="cf-name">Full Name *</label><input id="cf-name" name="name" type="text" required value="' + esc(item.name) + '" placeholder="Enter full name" /></div>' +
                '<div class="form-group"><label for="cf-role">Role *</label>' +
                  '<select id="cf-role" name="role">' +
                    ['Individual / Learner', 'Parent / Caregiver', 'Educator / Tutor', 'Therapist / Specialist', 'Professional'].map(function (r) {
                      return '<option value="' + esc(r) + '" ' + (item.role === r ? 'selected' : '') + '>' + esc(r) + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="cf-rel">Relationship / Specialty</label><input id="cf-rel" name="relationship" type="text" value="' + esc(item.relationship) + '" placeholder="e.g. Speech Therapist, Parent" /></div>' +
                '<div class="form-group"><label for="cf-status">Connection Status</label>' +
                  '<select id="cf-status" name="status">' +
                    ['Active', 'Pending', 'Paused', 'Rejected'].map(function (s) {
                      return '<option value="' + esc(s) + '" ' + (item.status === s ? 'selected' : '') + '>' + esc(s) + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" value="' + esc(item.email) + '" placeholder="Optional email" /></div>' +
                '<div class="form-group"><label for="cf-phone">Phone</label><input id="cf-phone" name="phone" type="text" value="' + esc(item.phone) + '" placeholder="Optional phone" /></div>' +
              '</div>' +
              '<div class="form-group"><label for="cf-focus">Focus Area</label><input id="cf-focus" name="focusArea" type="text" value="' + esc(item.focusArea) + '" placeholder="e.g. Reading comprehension, Daily focus" /></div>' +
              '<div class="form-group"><label for="cf-notes">Notes</label><textarea id="cf-notes" name="notes" rows="3" placeholder="Optional notes...">' + esc(item.notes) + '</textarea></div>' +
              '<div class="modal-footer">' +
                '<button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Add Connection') + '</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    if (modalSpec.type === 'activity') {
      const item = modalSpec.item || {
        title: '',
        category: domains[0],
        assignedTo: participants[0] || 'Self / General',
        frequency: 'One-time',
        scheduledDate: today,
        duration: 20,
        priority: 'Medium',
        status: 'Pending',
        score: '',
        notes: ''
      };
      const isEdit = Boolean(modalSpec.item);
      return (
        '<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
          '<div class="modal-card">' +
            '<div class="modal-header">' +
              '<h3 id="modal-title">' + (isEdit ? 'Edit Activity' : 'Add New Activity') + '</h3>' +
              '<button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">&times;</button>' +
            '</div>' +
            '<form id="activity-form" class="modal-form" data-id="' + esc(isEdit ? item.id : '') + '">' +
              '<div class="form-group"><label for="af-title">Activity Title *</label><input id="af-title" name="title" type="text" required value="' + esc(item.title) + '" placeholder="Enter activity title" /></div>' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="af-cat">Development Category</label>' +
                  '<select id="af-cat" name="category" data-custom-target="af-custom-cat-wrap">' +
                    renderDomainOptions(domains, item.category) +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="af-learner">Assigned Participant</label>' +
                  '<select id="af-learner" name="assignedTo">' +
                    renderParticipantOptions(participants, item.assignedTo) +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-group hidden" id="af-custom-cat-wrap"><label for="af-custom-cat">Custom Category Name</label><input id="af-custom-cat" name="customCategory" type="text" placeholder="Enter custom development category" /></div>' +
              '<div class="form-row-3">' +
                '<div class="form-group"><label for="af-freq">Frequency</label>' +
                  '<select id="af-freq" name="frequency">' +
                    ['One-time', 'Daily', 'Weekly', 'Bi-weekly', 'Monthly'].map(function (f) {
                      return '<option value="' + esc(f) + '" ' + ((item.frequency || 'One-time') === f ? 'selected' : '') + '>' + esc(f) + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="af-date">Due Date</label><input id="af-date" name="scheduledDate" type="date" value="' + esc(item.scheduledDate) + '" /></div>' +
                '<div class="form-group"><label for="af-dur">Duration (mins)</label><input id="af-dur" name="duration" type="number" min="1" max="240" value="' + esc(item.duration) + '" /></div>' +
              '</div>' +
              '<div class="form-row-3">' +
                '<div class="form-group"><label for="af-prio">Priority</label>' +
                  '<select id="af-prio" name="priority">' +
                    ['High', 'Medium', 'Low'].map(function (p) {
                      return '<option value="' + esc(p) + '" ' + (item.priority === p ? 'selected' : '') + '>' + esc(p) + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="af-status">Status</label>' +
                  '<select id="af-status" name="status">' +
                    ['Pending', 'In Progress', 'Completed'].map(function (s) {
                      return '<option value="' + esc(s) + '" ' + (item.status === s ? 'selected' : '') + '>' + esc(s) + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="af-score">Score % (Optional)</label><input id="af-score" name="score" type="number" min="1" max="100" value="' + esc(item.score == null ? '' : item.score) + '" placeholder="Optional" /></div>' +
              '</div>' +
              '<div class="form-group"><label for="af-notes">Notes</label><textarea id="af-notes" name="notes" rows="2" placeholder="Optional instructions or accommodations...">' + esc(item.notes) + '</textarea></div>' +
              '<div class="modal-footer">' +
                '<button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Activity' : 'Create Activity') + '</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    if (modalSpec.type === 'goal') {
      const item = modalSpec.item || {
        title: '',
        domain: domains[0],
        learner: participants[0] || 'Self / General',
        currentValue: 0,
        targetValue: 10,
        unit: 'sessions',
        targetDate: global.MAPLE_CONNECT_DEMO.formatOffsetDate(14),
        status: 'On Track',
        notes: ''
      };
      const isEdit = Boolean(modalSpec.item);
      return (
        '<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
          '<div class="modal-card">' +
            '<div class="modal-header">' +
              '<h3 id="modal-title">' + (isEdit ? 'Edit Development Goal' : 'Create Development Goal') + '</h3>' +
              '<button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">&times;</button>' +
            '</div>' +
            '<form id="goal-form" class="modal-form" data-id="' + esc(isEdit ? item.id : '') + '">' +
              '<div class="form-group"><label for="gf-title">Goal Title *</label><input id="gf-title" name="title" type="text" required value="' + esc(item.title) + '" placeholder="Enter goal title" /></div>' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="gf-domain">Development Area</label>' +
                  '<select id="gf-domain" name="domain" data-custom-target="gf-custom-domain-wrap">' +
                    renderDomainOptions(domains, item.domain) +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="gf-learner">Participant</label>' +
                  '<select id="gf-learner" name="learner">' +
                    renderParticipantOptions(participants, item.learner) +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-group hidden" id="gf-custom-domain-wrap"><label for="gf-custom-domain">Custom Development Area</label><input id="gf-custom-domain" name="customDomain" type="text" placeholder="Enter development area" /></div>' +
              '<div class="form-row-3">' +
                '<div class="form-group"><label for="gf-cur">Current</label><input id="gf-cur" name="currentValue" type="number" min="0" value="' + esc(item.currentValue) + '" /></div>' +
                '<div class="form-group"><label for="gf-tgt">Target</label><input id="gf-tgt" name="targetValue" type="number" min="1" value="' + esc(item.targetValue) + '" /></div>' +
                '<div class="form-group"><label for="gf-unit">Unit</label><input id="gf-unit" name="unit" type="text" value="' + esc(item.unit) + '" placeholder="sessions" /></div>' +
              '</div>' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="gf-date">Target Date</label><input id="gf-date" name="targetDate" type="date" value="' + esc(item.targetDate) + '" /></div>' +
                '<div class="form-group"><label for="gf-status">Status</label>' +
                  '<select id="gf-status" name="status">' +
                    ['On Track', 'Needs Attention', 'Achieved'].map(function (s) {
                      return '<option value="' + esc(s) + '" ' + (item.status === s ? 'selected' : '') + '>' + esc(s) + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-group"><label for="gf-notes">Notes</label><textarea id="gf-notes" name="notes" rows="2" placeholder="Optional support strategy...">' + esc(item.notes) + '</textarea></div>' +
              '<div class="modal-footer">' +
                '<button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Goal' : 'Create Goal') + '</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    if (modalSpec.type === 'log') {
      return (
        '<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
          '<div class="modal-card">' +
            '<div class="modal-header">' +
              '<h3 id="modal-title">Log Participation Session</h3>' +
              '<button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">&times;</button>' +
            '</div>' +
            '<form id="log-form" class="modal-form">' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="lf-learner">Participant</label>' +
                  '<select id="lf-learner" name="learner">' +
                    renderParticipantOptions(participants, participants[0] || 'Self / General') +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="lf-domain">Development Area</label>' +
                  '<select id="lf-domain" name="domain" data-custom-target="lf-custom-domain-wrap">' +
                    renderDomainOptions(domains, domains[0]) +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-group hidden" id="lf-custom-domain-wrap"><label for="lf-custom-domain">Custom Development Area</label><input id="lf-custom-domain" name="customDomain" type="text" placeholder="Enter development area" /></div>' +
              '<div class="form-row-3">' +
                '<div class="form-group"><label for="lf-date">Date</label><input id="lf-date" name="date" type="date" value="' + esc(today) + '" /></div>' +
                '<div class="form-group"><label for="lf-dur">Minutes</label><input id="lf-dur" name="durationMinutes" type="number" min="1" max="240" value="20" /></div>' +
                '<div class="form-group"><label for="lf-score">Score % (Optional)</label><input id="lf-score" name="engagementScore" type="number" min="1" max="100" placeholder="Optional" /></div>' +
              '</div>' +
              '<div class="form-group"><label for="lf-note">Session Note *</label><input id="lf-note" name="note" type="text" required placeholder="Describe the recorded session" /></div>' +
              '<div class="modal-footer">' +
                '<button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">Save Session</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    if (modalSpec.type === 'observation') {
      return (
        '<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
          '<div class="modal-card">' +
            '<div class="modal-header">' +
              '<h3 id="modal-title">Add Observation or Recommendation</h3>' +
              '<button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">&times;</button>' +
            '</div>' +
            '<form id="observation-form" class="modal-form">' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="of-type">Entry Type</label>' +
                  '<select id="of-type" name="type">' +
                    '<option value="Caregiver Observation">Caregiver Observation</option>' +
                    '<option value="Professional Recommendation">Professional Recommendation</option>' +
                  '</select>' +
                '</div>' +
                '<div class="form-group"><label for="of-learner">Participant</label>' +
                  '<select id="of-learner" name="learner">' +
                    renderParticipantOptions(participants, participants[0] || 'Self / General') +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="form-row">' +
                '<div class="form-group"><label for="of-author">Recorded By *</label><input id="of-author" name="author" type="text" required value="GUIDE" placeholder="Name or role" /></div>' +
                '<div class="form-group"><label for="of-date">Date</label><input id="of-date" name="date" type="date" value="' + esc(today) + '" /></div>' +
              '</div>' +
              '<div class="form-group"><label for="of-note">Observation / Recommendation *</label><textarea id="of-note" name="note" rows="3" required placeholder="Enter factual caregiver observation or professional recommendation..."></textarea></div>' +
              '<div class="modal-footer">' +
                '<button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">Save Entry</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    return '';
  }

  global.MAPLE_CONNECT_VIEWS = {
    renderLoginView: renderLoginView,
    renderAppShell: renderAppShell,
    renderModal: renderModal
  };
})(window);
