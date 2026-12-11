(function (global) {
  'use strict';

  const STORAGE_DATA_KEY = 'maple_connect_data_v1';
  const STORAGE_SESSION_KEY = 'maple_connect_session_v1';
  const STORAGE_PREFS_KEY = 'maple_connect_prefs_v1';
  const CURRENT_VERSION = '1.1.0';

  const DOMAINS = [
    'Reading & Literacy',
    'Focus & Attention',
    'Sign & Communication',
    'Cognitive & Memory',
    'Social & Emotional'
  ];

  const DOMAIN_COLORS = {
    'Reading & Literacy': '#7C3AED',
    'Focus & Attention': '#0EA5E9',
    'Sign & Communication': '#EC4899',
    'Cognitive & Memory': '#10B981',
    'Social & Emotional': '#F59E0B'
  };

  function getDomainColor(domain) {
    if (DOMAIN_COLORS[domain]) return DOMAIN_COLORS[domain];
    const palette = ['#6366F1', '#14B8A6', '#F97316', '#8B5CF6', '#06B6D4'];
    let hash = 0;
    const str = String(domain || '');
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return palette[hash % palette.length];
  }

  function todayISO() {
    return global.MAPLE_CONNECT_DEMO.formatOffsetDate(0);
  }

  function parseISODate(isoStr) {
    if (!isoStr) return null;
    const parts = String(isoStr).split('-');
    if (parts.length !== 3) return null;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0, 0);
    return isNaN(d.getTime()) ? null : d;
  }

  function daysAgoFromToday(isoStr) {
    const target = parseISODate(isoStr);
    const now = parseISODate(todayISO());
    if (!target || !now) return 9999;
    return Math.round((now.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function loadState() {
    const saved = safeParse(localStorage.getItem(STORAGE_DATA_KEY), null);
    if (
      saved &&
      saved.version === CURRENT_VERSION &&
      Array.isArray(saved.connections) &&
      Array.isArray(saved.activities) &&
      Array.isArray(saved.goals) &&
      Array.isArray(saved.progressLogs) &&
      Array.isArray(saved.observations)
    ) {
      return saved;
    }
    const fresh = global.MAPLE_CONNECT_DEMO.buildInitialState();
    saveState(fresh);
    return fresh;
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(state));
  }

  function loadPrefs() {
    const saved = safeParse(localStorage.getItem(STORAGE_PREFS_KEY), null);
    return Object.assign(
      { theme: 'light', dyslexiaMode: false, activeLearner: 'All' },
      saved || {}
    );
  }

  function savePrefs(prefs) {
    localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
  }

  function getSession() {
    const s = safeParse(localStorage.getItem(STORAGE_SESSION_KEY), null);
    return s && s.authenticated === true ? s : null;
  }

  function login(username, password) {
    const u = String(username || '').trim();
    const p = String(password || '').trim();
    if (!u || !p) {
      return { ok: false, error: 'Please enter both username and access PIN.' };
    }
    if (u === 'GUIDE' && p === '1234') {
      const state = loadState();
      const session = {
        authenticated: true,
        username: 'GUIDE',
        displayName: (state.caregiver && state.caregiver.displayName) || 'Caregiver Guide',
        roleTitle: (state.caregiver && state.caregiver.roleTitle) || 'Primary Caregiver',
        loginAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
      return { ok: true, session: session };
    }
    return {
      ok: false,
      error: 'Invalid credentials. Please use caregiver username GUIDE and PIN 1234.'
    };
  }

  function logout() {
    localStorage.removeItem(STORAGE_SESSION_KEY);
  }

  function resetDemoData() {
    const fresh = global.MAPLE_CONNECT_DEMO.buildInitialState();
    saveState(fresh);
    const prefs = loadPrefs();
    prefs.activeLearner = 'All';
    savePrefs(prefs);
    return fresh;
  }

  // --- Connections CRUD ---
  function addConnection(payload) {
    const state = loadState();
    const conn = {
      id: uid('conn'),
      name: String(payload.name || '').trim(),
      role: payload.role || 'Individual / Learner',
      relationship: String(payload.relationship || '').trim(),
      email: String(payload.email || '').trim(),
      phone: String(payload.phone || '').trim(),
      status: payload.status || 'Active',
      focusArea: String(payload.focusArea || '').trim(),
      notes: String(payload.notes || '').trim()
    };
    state.connections.unshift(conn);
    saveState(state);
    return conn;
  }

  function updateConnection(id, payload) {
    const state = loadState();
    const idx = state.connections.findIndex(function (c) { return c.id === id; });
    if (idx === -1) return null;
    const prev = state.connections[idx];
    const updated = Object.assign({}, prev, {
      name: payload.name !== undefined ? String(payload.name).trim() : prev.name,
      role: payload.role !== undefined ? payload.role : prev.role,
      relationship: payload.relationship !== undefined ? String(payload.relationship).trim() : prev.relationship,
      email: payload.email !== undefined ? String(payload.email).trim() : prev.email,
      phone: payload.phone !== undefined ? String(payload.phone).trim() : prev.phone,
      status: payload.status !== undefined ? payload.status : prev.status,
      focusArea: payload.focusArea !== undefined ? String(payload.focusArea).trim() : prev.focusArea,
      notes: payload.notes !== undefined ? String(payload.notes).trim() : prev.notes
    });
    state.connections[idx] = updated;
    saveState(state);
    return updated;
  }

  function acceptConnection(id) {
    return updateConnection(id, { status: 'Active' });
  }

  function rejectConnection(id) {
    return updateConnection(id, { status: 'Rejected' });
  }

  function cycleConnectionStatus(id) {
    const state = loadState();
    const conn = state.connections.find(function (c) { return c.id === id; });
    if (!conn) return null;
    const nextMap = { Pending: 'Active', Active: 'Paused', Paused: 'Active', Rejected: 'Active' };
    conn.status = nextMap[conn.status] || 'Active';
    saveState(state);
    return conn;
  }

  function deleteConnection(id) {
    const state = loadState();
    state.connections = state.connections.filter(function (c) { return c.id !== id; });
    saveState(state);
  }

  // --- Activities CRUD + Progress Log Sync ---
  function normalizeScore(rawScore) {
    if (rawScore === '' || rawScore === null || rawScore === undefined) return null;
    const num = Number(rawScore);
    if (!isFinite(num) || num <= 0) return null;
    return Math.min(100, Math.max(1, Math.round(num)));
  }

  function syncActivityLog(state, activity) {
    state.progressLogs = state.progressLogs.filter(function (l) {
      return l.activityId !== activity.id;
    });
    if (activity.status === 'Completed') {
      state.progressLogs.unshift({
        id: 'log-' + activity.id,
        activityId: activity.id,
        date: activity.completedDate || todayISO(),
        learner: activity.assignedTo || 'Self / General',
        domain: activity.category || DOMAINS[0],
        durationMinutes: Math.max(1, Number(activity.duration) || 15),
        engagementScore: normalizeScore(activity.score),
        note: activity.title
      });
    }
  }

  function addActivity(payload) {
    const state = loadState();
    const status = payload.status || 'Pending';
    const scheduledDate = payload.scheduledDate || todayISO();
    const customCat = String(payload.customCategory || '').trim();
    const category = payload.category === '__custom__' && customCat
      ? customCat
      : (payload.category || DOMAINS[0]);

    const activity = {
      id: uid('act'),
      title: String(payload.title || '').trim(),
      category: category,
      assignedTo: String(payload.assignedTo || 'Self / General').trim() || 'Self / General',
      frequency: payload.frequency || 'One-time',
      scheduledDate: scheduledDate,
      completedDate: status === 'Completed' ? (payload.completedDate || todayISO()) : null,
      duration: Math.max(1, Number(payload.duration) || 15),
      priority: payload.priority || 'Medium',
      status: status,
      score: normalizeScore(payload.score),
      notes: String(payload.notes || '').trim()
    };
    state.activities.unshift(activity);
    syncActivityLog(state, activity);
    saveState(state);
    return activity;
  }

  function updateActivity(id, payload) {
    const state = loadState();
    const idx = state.activities.findIndex(function (a) { return a.id === id; });
    if (idx === -1) return null;
    const prev = state.activities[idx];
    const nextStatus = payload.status !== undefined ? payload.status : prev.status;
    let nextCompletedDate = prev.completedDate;
    if (nextStatus === 'Completed' && !nextCompletedDate) {
      nextCompletedDate = todayISO();
    } else if (nextStatus !== 'Completed') {
      nextCompletedDate = null;
    }

    const customCat = String(payload.customCategory || '').trim();
    const nextCategory = payload.category === '__custom__' && customCat
      ? customCat
      : (payload.category !== undefined ? payload.category : prev.category);

    const updated = Object.assign({}, prev, {
      title: payload.title !== undefined ? String(payload.title).trim() : prev.title,
      category: nextCategory,
      assignedTo: payload.assignedTo !== undefined ? (String(payload.assignedTo).trim() || 'Self / General') : prev.assignedTo,
      frequency: payload.frequency !== undefined ? payload.frequency : prev.frequency,
      scheduledDate: payload.scheduledDate !== undefined ? payload.scheduledDate : prev.scheduledDate,
      duration: payload.duration !== undefined ? Math.max(1, Number(payload.duration) || 15) : prev.duration,
      priority: payload.priority !== undefined ? payload.priority : prev.priority,
      status: nextStatus,
      score: payload.score !== undefined ? normalizeScore(payload.score) : prev.score,
      notes: payload.notes !== undefined ? String(payload.notes).trim() : prev.notes,
      completedDate: nextCompletedDate
    });

    state.activities[idx] = updated;
    syncActivityLog(state, updated);
    saveState(state);
    return updated;
  }

  function toggleActivityComplete(id) {
    const state = loadState();
    const act = state.activities.find(function (a) { return a.id === id; });
    if (!act) return null;
    if (act.status === 'Completed') {
      act.status = 'Pending';
      act.completedDate = null;
    } else {
      act.status = 'Completed';
      act.completedDate = todayISO();
    }
    syncActivityLog(state, act);
    saveState(state);
    return act;
  }

  function deleteActivity(id) {
    const state = loadState();
    state.activities = state.activities.filter(function (a) { return a.id !== id; });
    state.progressLogs = state.progressLogs.filter(function (l) { return l.activityId !== id; });
    saveState(state);
  }

  // --- Development Goals CRUD ---
  function resolveGoalStatus(currentValue, targetValue, explicitStatus) {
    const cur = Number(currentValue) || 0;
    const tgt = Math.max(1, Number(targetValue) || 1);
    if (cur >= tgt || explicitStatus === 'Achieved') return 'Achieved';
    if (explicitStatus === 'Needs Attention') return 'Needs Attention';
    return 'On Track';
  }

  function addGoal(payload) {
    const state = loadState();
    const currentValue = Math.max(0, Number(payload.currentValue) || 0);
    const targetValue = Math.max(1, Number(payload.targetValue) || 10);
    const customArea = String(payload.customDomain || '').trim();
    const domain = payload.domain === '__custom__' && customArea
      ? customArea
      : (payload.domain || DOMAINS[0]);

    const goal = {
      id: uid('goal'),
      title: String(payload.title || '').trim(),
      domain: domain,
      learner: String(payload.learner || 'Self / General').trim() || 'Self / General',
      currentValue: currentValue,
      targetValue: targetValue,
      unit: String(payload.unit || 'sessions').trim() || 'sessions',
      targetDate: payload.targetDate || global.MAPLE_CONNECT_DEMO.formatOffsetDate(14),
      status: resolveGoalStatus(currentValue, targetValue, payload.status),
      notes: String(payload.notes || '').trim()
    };
    state.goals.unshift(goal);
    saveState(state);
    return goal;
  }

  function updateGoal(id, payload) {
    const state = loadState();
    const idx = state.goals.findIndex(function (g) { return g.id === id; });
    if (idx === -1) return null;
    const prev = state.goals[idx];
    const currentValue = payload.currentValue !== undefined ? Math.max(0, Number(payload.currentValue) || 0) : prev.currentValue;
    const targetValue = payload.targetValue !== undefined ? Math.max(1, Number(payload.targetValue) || 1) : prev.targetValue;
    const customArea = String(payload.customDomain || '').trim();
    const nextDomain = payload.domain === '__custom__' && customArea
      ? customArea
      : (payload.domain !== undefined ? payload.domain : prev.domain);

    const status = resolveGoalStatus(
      currentValue,
      targetValue,
      payload.status !== undefined ? payload.status : prev.status
    );

    const updated = Object.assign({}, prev, {
      title: payload.title !== undefined ? String(payload.title).trim() : prev.title,
      domain: nextDomain,
      learner: payload.learner !== undefined ? (String(payload.learner).trim() || 'Self / General') : prev.learner,
      currentValue: currentValue,
      targetValue: targetValue,
      unit: payload.unit !== undefined ? String(payload.unit).trim() : prev.unit,
      targetDate: payload.targetDate !== undefined ? payload.targetDate : prev.targetDate,
      status: status,
      notes: payload.notes !== undefined ? String(payload.notes).trim() : prev.notes
    });

    state.goals[idx] = updated;
    saveState(state);
    return updated;
  }

  function adjustGoalProgress(id, delta) {
    const state = loadState();
    const goal = state.goals.find(function (g) { return g.id === id; });
    if (!goal) return null;
    const nextVal = Math.max(0, Math.min(goal.targetValue, Number(goal.currentValue) + delta));
    goal.currentValue = nextVal;
    const prevExplicit = goal.status === 'Achieved' && nextVal < goal.targetValue ? 'On Track' : goal.status;
    goal.status = resolveGoalStatus(goal.currentValue, goal.targetValue, prevExplicit);
    saveState(state);
    return goal;
  }

  function markGoalAchieved(id) {
    const state = loadState();
    const goal = state.goals.find(function (g) { return g.id === id; });
    if (!goal) return null;
    goal.currentValue = goal.targetValue;
    goal.status = 'Achieved';
    saveState(state);
    return goal;
  }

  function deleteGoal(id) {
    const state = loadState();
    state.goals = state.goals.filter(function (g) { return g.id !== id; });
    saveState(state);
  }

  // --- Participation / Session Logs ---
  function addProgressLog(payload) {
    const state = loadState();
    const customDomain = String(payload.customDomain || '').trim();
    const domain = payload.domain === '__custom__' && customDomain
      ? customDomain
      : (payload.domain || DOMAINS[0]);

    const entry = {
      id: uid('log'),
      activityId: null,
      date: payload.date || todayISO(),
      learner: String(payload.learner || 'Self / General').trim() || 'Self / General',
      domain: domain,
      durationMinutes: Math.max(1, Number(payload.durationMinutes) || 15),
      engagementScore: normalizeScore(payload.engagementScore),
      note: String(payload.note || '').trim() || 'Recorded participation session'
    };
    state.progressLogs.unshift(entry);
    saveState(state);
    return entry;
  }

  function deleteProgressLog(id) {
    const state = loadState();
    state.progressLogs = state.progressLogs.filter(function (l) { return l.id !== id; });
    saveState(state);
  }

  // --- Manual Caregiver Observations & Professional Recommendations ---
  function addObservation(payload) {
    const state = loadState();
    const entry = {
      id: uid('obs'),
      type: payload.type === 'Professional Recommendation' ? 'Professional Recommendation' : 'Caregiver Observation',
      author: String(payload.author || 'GUIDE').trim() || 'GUIDE',
      learner: String(payload.learner || 'Self / General').trim() || 'Self / General',
      date: payload.date || todayISO(),
      note: String(payload.note || '').trim()
    };
    state.observations.unshift(entry);
    saveState(state);
    return entry;
  }

  function deleteObservation(id) {
    const state = loadState();
    state.observations = state.observations.filter(function (o) { return o.id !== id; });
    saveState(state);
  }

  // --- Participant & Domain Lists ---
  function getLearnerNames(state) {
    const names = [];
    state.connections.forEach(function (c) {
      if (c.status !== 'Rejected' && c.name && names.indexOf(c.name) === -1) {
        names.push(c.name);
      }
    });
    state.activities.forEach(function (a) {
      if (a.assignedTo && a.assignedTo !== 'Self / General' && names.indexOf(a.assignedTo) === -1) {
        names.push(a.assignedTo);
      }
    });
    state.goals.forEach(function (g) {
      if (g.learner && g.learner !== 'Self / General' && names.indexOf(g.learner) === -1) {
        names.push(g.learner);
      }
    });
    return names;
  }

  function getAllDomains(state) {
    const list = DOMAINS.slice();
    state.activities.forEach(function (a) {
      if (a.category && list.indexOf(a.category) === -1) list.push(a.category);
    });
    state.goals.forEach(function (g) {
      if (g.domain && list.indexOf(g.domain) === -1) list.push(g.domain);
    });
    state.progressLogs.forEach(function (l) {
      if (l.domain && list.indexOf(l.domain) === -1) list.push(l.domain);
    });
    return list;
  }

  function filterByLearner(items, learnerField, learnerFilter) {
    if (!learnerFilter || learnerFilter === 'All') return items;
    return items.filter(function (item) {
      return item[learnerField] === learnerFilter;
    });
  }

  function computeStreakDays(logs) {
    if (!logs.length) return 0;
    const dateSet = {};
    logs.forEach(function (l) {
      if (l.date) dateSet[l.date] = true;
    });
    let streak = 0;
    let offset = dateSet[todayISO()] ? 0 : 1;
    while (offset < 90) {
      const iso = global.MAPLE_CONNECT_DEMO.formatOffsetDate(-offset);
      if (dateSet[iso]) {
        streak++;
        offset++;
      } else {
        break;
      }
    }
    return streak;
  }

  function getDashboardStats(learnerFilter) {
    const state = loadState();
    const activities = filterByLearner(state.activities, 'assignedTo', learnerFilter);
    const goals = filterByLearner(state.goals, 'learner', learnerFilter);
    const logs = filterByLearner(state.progressLogs, 'learner', learnerFilter);

    const totalActivities = activities.length;
    const completedActivities = activities.filter(function (a) { return a.status === 'Completed'; }).length;
    const pendingActivities = activities.filter(function (a) { return a.status === 'Pending'; }).length;
    const inProgressActivities = activities.filter(function (a) { return a.status === 'In Progress'; }).length;
    const completionRate = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : null;

    const totalGoals = goals.length;
    const achievedGoals = goals.filter(function (g) {
      return g.status === 'Achieved' || g.currentValue >= g.targetValue;
    }).length;
    const activeGoals = totalGoals - achievedGoals;
    const avgGoalProgress = totalGoals > 0
      ? Math.round(
          goals.reduce(function (sum, g) {
            return sum + Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
          }, 0) / totalGoals
        )
      : null;

    const weeklyLogs = logs.filter(function (l) {
      const diff = daysAgoFromToday(l.date);
      return diff >= 0 && diff <= 6;
    });
    const weeklyMinutes = weeklyLogs.reduce(function (s, l) { return s + (Number(l.durationMinutes) || 0); }, 0);
    const scoredWeekly = weeklyLogs.filter(function (l) { return typeof l.engagementScore === 'number'; });
    const weeklyAvgScore = scoredWeekly.length
      ? Math.round(scoredWeekly.reduce(function (s, l) { return s + l.engagementScore; }, 0) / scoredWeekly.length)
      : null;

    const activeConnections = state.connections.filter(function (c) { return c.status === 'Active'; }).length;
    const pendingConnections = state.connections.filter(function (c) { return c.status === 'Pending'; }).length;

    return {
      totalConnections: state.connections.length,
      activeConnections: activeConnections,
      pendingConnections: pendingConnections,
      totalActivities: totalActivities,
      completedActivities: completedActivities,
      pendingActivities: pendingActivities,
      inProgressActivities: inProgressActivities,
      completionRate: completionRate,
      totalGoals: totalGoals,
      activeGoals: activeGoals,
      achievedGoals: achievedGoals,
      avgGoalProgress: avgGoalProgress,
      weeklyMinutes: weeklyMinutes,
      weeklySessions: weeklyLogs.length,
      weeklyAvgScore: weeklyAvgScore,
      streakDays: computeStreakDays(logs)
    };
  }

  function getProgressAnalytics(rangeDays, learnerFilter) {
    const state = loadState();
    const days = rangeDays === 'all' ? 365 : Number(rangeDays) || 30;
    const allLogs = filterByLearner(state.progressLogs, 'learner', learnerFilter);
    const allGoals = filterByLearner(state.goals, 'learner', learnerFilter);
    const allActivities = filterByLearner(state.activities, 'assignedTo', learnerFilter);
    const domains = getAllDomains(state);

    const periodLogs = allLogs.filter(function (l) {
      const diff = daysAgoFromToday(l.date);
      return diff >= 0 && diff < days;
    });

    const daily7Days = [];
    for (let i = 6; i >= 0; i--) {
      const iso = global.MAPLE_CONNECT_DEMO.formatOffsetDate(-i);
      const dObj = parseISODate(iso);
      const label = dObj.toLocaleDateString('en-US', { weekday: 'short' });
      const dayLogs = allLogs.filter(function (l) { return l.date === iso; });
      const minutes = dayLogs.reduce(function (s, l) { return s + (Number(l.durationMinutes) || 0); }, 0);
      const scoredDay = dayLogs.filter(function (l) { return typeof l.engagementScore === 'number'; });
      const avgScore = scoredDay.length
        ? Math.round(scoredDay.reduce(function (s, l) { return s + l.engagementScore; }, 0) / scoredDay.length)
        : null;
      daily7Days.push({
        date: iso,
        label: label,
        minutes: minutes,
        sessions: dayLogs.length,
        avgScore: avgScore
      });
    }

    const windowSpan = days === 365 ? 30 : days;
    const bucketCount = windowSpan <= 7 ? 7 : 6;
    const bucketSize = Math.max(1, Math.ceil(windowSpan / bucketCount));
    const trendPoints = [];
    for (let b = bucketCount - 1; b >= 0; b--) {
      const endOffset = b * bucketSize;
      const startOffset = endOffset + bucketSize - 1;
      const bucketLogs = allLogs.filter(function (l) {
        const diff = daysAgoFromToday(l.date);
        return diff >= endOffset && diff <= startOffset;
      });
      const endIso = global.MAPLE_CONNECT_DEMO.formatOffsetDate(-endOffset);
      const endDate = parseISODate(endIso);
      const label = windowSpan <= 7
        ? endDate.toLocaleDateString('en-US', { weekday: 'short' })
        : endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const totalMins = bucketLogs.reduce(function (s, l) { return s + (Number(l.durationMinutes) || 0); }, 0);
      const scoredBucket = bucketLogs.filter(function (l) { return typeof l.engagementScore === 'number'; });
      const avgScore = scoredBucket.length
        ? Math.round(scoredBucket.reduce(function (s, l) { return s + l.engagementScore; }, 0) / scoredBucket.length)
        : null;
      trendPoints.push({
        label: label,
        minutes: totalMins,
        sessions: bucketLogs.length,
        avgScore: avgScore
      });
    }

    const domainBreakdown = domains.map(function (domain) {
      const dLogs = periodLogs.filter(function (l) { return l.domain === domain; });
      const dGoals = allGoals.filter(function (g) { return g.domain === domain; });
      const dActs = allActivities.filter(function (a) { return a.category === domain; });
      const completedActs = dActs.filter(function (a) { return a.status === 'Completed'; }).length;
      const minutes = dLogs.reduce(function (s, l) { return s + (Number(l.durationMinutes) || 0); }, 0);
      const scoredDomain = dLogs.filter(function (l) { return typeof l.engagementScore === 'number'; });
      const avgScore = scoredDomain.length
        ? Math.round(scoredDomain.reduce(function (s, l) { return s + l.engagementScore; }, 0) / scoredDomain.length)
        : null;
      const goalProgress = dGoals.length
        ? Math.round(
            dGoals.reduce(function (s, g) {
              return s + Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
            }, 0) / dGoals.length
          )
        : null;

      return {
        domain: domain,
        color: getDomainColor(domain),
        sessions: dLogs.length,
        minutes: minutes,
        avgScore: avgScore,
        completedActivities: completedActs,
        totalActivities: dActs.length,
        goalProgress: goalProgress
      };
    });

    const totalMinutes = periodLogs.reduce(function (s, l) { return s + (Number(l.durationMinutes) || 0); }, 0);
    const scoredAll = periodLogs.filter(function (l) { return typeof l.engagementScore === 'number'; });
    const avgScore = scoredAll.length
      ? Math.round(scoredAll.reduce(function (s, l) { return s + l.engagementScore; }, 0) / scoredAll.length)
      : null;

    return {
      rangeDays: days,
      hasData: periodLogs.length > 0,
      hasAnyActivitiesOrLogs: periodLogs.length > 0 || allActivities.length > 0 || allGoals.length > 0,
      totalSessions: periodLogs.length,
      totalMinutes: totalMinutes,
      avgScore: avgScore,
      streakDays: computeStreakDays(allLogs),
      daily7Days: daily7Days,
      trendPoints: trendPoints,
      domainBreakdown: domainBreakdown,
      recentLogs: periodLogs.slice().sort(function (a, b) {
        return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
      })
    };
  }

  function getReportData(periodType, learnerFilter) {
    const isWeekly = periodType !== 'monthly';
    const windowDays = isWeekly ? 7 : 30;
    const state = loadState();
    const analytics = getProgressAnalytics(windowDays, learnerFilter);

    const activities = filterByLearner(state.activities, 'assignedTo', learnerFilter);
    const periodActivities = activities.filter(function (a) {
      const refDate = a.status === 'Completed' ? (a.completedDate || a.scheduledDate) : a.scheduledDate;
      const diff = daysAgoFromToday(refDate);
      return diff >= -30 && diff < windowDays;
    });
    const completedList = periodActivities.filter(function (a) { return a.status === 'Completed'; });
    const pendingList = periodActivities.filter(function (a) { return a.status !== 'Completed'; });
    const completionRate = periodActivities.length
      ? Math.round((completedList.length / periodActivities.length) * 100)
      : null;

    const goals = filterByLearner(state.goals, 'learner', learnerFilter);
    const achievements = goals.filter(function (g) {
      return g.status === 'Achieved' || g.currentValue >= g.targetValue;
    });
    const attentionGoals = goals.filter(function (g) {
      return g.status === 'Needs Attention';
    });
    const overduePending = pendingList.filter(function (a) {
      return daysAgoFromToday(a.scheduledDate) > 0;
    });

    const avgGoalPct = goals.length
      ? Math.round(
          goals.reduce(function (s, g) {
            return s + Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
          }, 0) / goals.length
        )
      : null;

    const observations = filterByLearner(state.observations, 'learner', learnerFilter).filter(function (o) {
      const diff = daysAgoFromToday(o.date);
      return diff >= -7 && diff < windowDays;
    });
    const caregiverObservations = observations.filter(function (o) {
      return o.type === 'Caregiver Observation';
    });
    const professionalRecommendations = observations.filter(function (o) {
      return o.type === 'Professional Recommendation';
    });

    const hasRecords =
      periodActivities.length > 0 ||
      analytics.recentLogs.length > 0 ||
      goals.length > 0 ||
      observations.length > 0;

    const startDate = global.MAPLE_CONNECT_DEMO.formatOffsetDate(-(windowDays - 1));
    const endDate = todayISO();

    return {
      periodType: isWeekly ? 'weekly' : 'monthly',
      periodLabel: isWeekly ? 'Weekly Growth Report (Last 7 Days)' : 'Monthly Growth Report (Last 30 Days)',
      dateRangeText: startDate + ' to ' + endDate,
      generatedDate: todayISO(),
      learnerFilter: learnerFilter || 'All',
      caregiverName: (state.caregiver && state.caregiver.displayName) || 'Caregiver Guide',
      caregiverUsername: (state.caregiver && state.caregiver.username) || 'GUIDE',
      hasRecords: hasRecords,
      totalActivitiesInPeriod: periodActivities.length,
      completedActivitiesInPeriod: completedList.length,
      pendingActivitiesInPeriod: pendingList.length,
      completionRate: completionRate,
      totalSessions: analytics.totalSessions,
      totalMinutes: analytics.totalMinutes,
      avgSessionMinutes: analytics.totalSessions ? Math.round(analytics.totalMinutes / analytics.totalSessions) : null,
      avgScore: analytics.avgScore,
      streakDays: analytics.streakDays,
      totalGoals: goals.length,
      achievedGoals: achievements.length,
      avgGoalPct: avgGoalPct,
      goals: goals,
      achievements: achievements,
      attentionGoals: attentionGoals,
      overduePending: overduePending,
      domainBreakdown: analytics.domainBreakdown.filter(function (d) {
        return d.sessions > 0 || d.totalActivities > 0 || d.goalProgress !== null;
      }),
      completedList: completedList,
      pendingList: pendingList,
      logs: analytics.recentLogs,
      caregiverObservations: caregiverObservations,
      professionalRecommendations: professionalRecommendations
    };
  }

  global.MAPLE_CONNECT_STORE = {
    DOMAINS: DOMAINS,
    DOMAIN_COLORS: DOMAIN_COLORS,
    getDomainColor: getDomainColor,
    todayISO: todayISO,
    loadState: loadState,
    saveState: saveState,
    loadPrefs: loadPrefs,
    savePrefs: savePrefs,
    getSession: getSession,
    login: login,
    logout: logout,
    resetDemoData: resetDemoData,
    addConnection: addConnection,
    updateConnection: updateConnection,
    acceptConnection: acceptConnection,
    rejectConnection: rejectConnection,
    cycleConnectionStatus: cycleConnectionStatus,
    deleteConnection: deleteConnection,
    addActivity: addActivity,
    updateActivity: updateActivity,
    toggleActivityComplete: toggleActivityComplete,
    deleteActivity: deleteActivity,
    addGoal: addGoal,
    updateGoal: updateGoal,
    adjustGoalProgress: adjustGoalProgress,
    markGoalAchieved: markGoalAchieved,
    deleteGoal: deleteGoal,
    addProgressLog: addProgressLog,
    deleteProgressLog: deleteProgressLog,
    addObservation: addObservation,
    deleteObservation: deleteObservation,
    getLearnerNames: getLearnerNames,
    getAllDomains: getAllDomains,
    getDashboardStats: getDashboardStats,
    getProgressAnalytics: getProgressAnalytics,
    getReportData: getReportData
  };
})(window);
