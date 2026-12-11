(function (global) {
  'use strict';

  const VALID_ROUTES = ['dashboard', 'connections', 'activities', 'goals', 'progress', 'reports'];

  const appState = {
    route: 'dashboard',
    sidebarOpen: false,
    modal: null,
    loginError: '',
    filters: {
      connSearch: '',
      connRole: 'All',
      actSearch: '',
      actStatus: 'All',
      actCategory: 'All',
      goalDomain: 'All',
      goalStatus: 'All',
      progressRange: '30',
      reportPeriod: 'weekly'
    }
  };

  function getRouteFromHash() {
    const raw = (global.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    return VALID_ROUTES.indexOf(raw) !== -1 ? raw : 'dashboard';
  }

  function applyThemeAndPrefs(prefs) {
    document.documentElement.setAttribute('data-theme', prefs.theme === 'dark' ? 'dark' : 'light');
    document.body.classList.toggle('dyslexia-mode', Boolean(prefs.dyslexiaMode));
  }

  function showToast(message, type) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container no-print';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast ' + (type === 'error' ? 'toast-error' : 'toast-success');
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.classList.add('is-leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    }, 2800);
  }

  function render() {
    const store = global.MAPLE_CONNECT_STORE;
    const views = global.MAPLE_CONNECT_VIEWS;
    const root = document.getElementById('app');
    const modalRoot = document.getElementById('modal-root');

    const prefs = store.loadPrefs();
    applyThemeAndPrefs(prefs);

    const session = store.getSession();
    if (!session) {
      root.innerHTML = views.renderLoginView(appState.loginError);
      modalRoot.innerHTML = '';
      return;
    }

    const state = store.loadState();
    const learners = store.getLearnerNames(state);
    const activeLearner = prefs.activeLearner === 'All' || learners.indexOf(prefs.activeLearner) !== -1
      ? prefs.activeLearner
      : 'All';

    root.innerHTML = views.renderAppShell({
      route: appState.route,
      sidebarOpen: appState.sidebarOpen,
      session: session,
      prefs: prefs,
      activeLearner: activeLearner,
      filters: appState.filters
    });

    modalRoot.innerHTML = views.renderModal(appState.modal);

    if (appState.modal) {
      const firstInput = modalRoot.querySelector('input, select, textarea');
      if (firstInput) firstInput.focus();
    }
  }

  function navigate(route) {
    if (VALID_ROUTES.indexOf(route) === -1) route = 'dashboard';
    appState.route = route;
    appState.sidebarOpen = false;
    if (global.location.hash !== '#' + route) {
      global.location.hash = '#' + route;
    }
    render();
  }

  function handleClick(e) {
    const store = global.MAPLE_CONNECT_STORE;

    const routeBtn = e.target.closest('[data-route]');
    if (routeBtn) {
      e.preventDefault();
      navigate(routeBtn.getAttribute('data-route'));
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) {
      if (e.target.classList.contains('modal-overlay')) {
        appState.modal = null;
        render();
      }
      return;
    }

    const action = actionEl.getAttribute('data-action');
    const id = actionEl.getAttribute('data-id');

    switch (action) {
      case 'toggle-password': {
        const pinInput = document.getElementById('login-password');
        if (pinInput) {
          const isPwd = pinInput.type === 'password';
          pinInput.type = isPwd ? 'text' : 'password';
          actionEl.textContent = isPwd ? 'Hide' : 'Show';
        }
        break;
      }
      case 'fill-demo-credentials': {
        const userEl = document.getElementById('login-username');
        const passEl = document.getElementById('login-password');
        if (userEl) userEl.value = 'GUIDE';
        if (passEl) passEl.value = '1234';
        appState.loginError = '';
        const errBox = document.getElementById('login-error');
        if (errBox) errBox.classList.add('hidden');
        break;
      }
      case 'logout': {
        store.logout();
        appState.modal = null;
        appState.sidebarOpen = false;
        appState.loginError = '';
        showToast('Signed out of MAPLE CONNECT.');
        render();
        break;
      }
      case 'toggle-sidebar': {
        appState.sidebarOpen = !appState.sidebarOpen;
        render();
        break;
      }
      case 'close-sidebar': {
        appState.sidebarOpen = false;
        render();
        break;
      }
      case 'toggle-theme': {
        const prefs = store.loadPrefs();
        prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
        store.savePrefs(prefs);
        render();
        break;
      }
      case 'toggle-dyslexia': {
        const prefs = store.loadPrefs();
        prefs.dyslexiaMode = !prefs.dyslexiaMode;
        store.savePrefs(prefs);
        showToast(prefs.dyslexiaMode ? 'Reading spacing enabled.' : 'Standard typography restored.');
        render();
        break;
      }
      case 'reset-demo': {
        store.resetDemoData();
        appState.modal = null;
        showToast('All saved records cleared. Clean state restored.');
        render();
        break;
      }
      case 'close-modal': {
        appState.modal = null;
        render();
        break;
      }
      case 'open-connection-modal': {
        appState.modal = { type: 'connection', item: null };
        render();
        break;
      }
      case 'edit-connection': {
        const item = store.loadState().connections.find(function (c) { return c.id === id; });
        if (item) {
          appState.modal = { type: 'connection', item: item };
          render();
        }
        break;
      }
      case 'accept-connection': {
        const updated = store.acceptConnection(id);
        if (updated) {
          showToast(updated.name + ' accepted into your care network.');
          render();
        }
        break;
      }
      case 'reject-connection': {
        const updated = store.rejectConnection(id);
        if (updated) {
          showToast(updated.name + ' marked as Rejected.');
          render();
        }
        break;
      }
      case 'cycle-connection-status': {
        const updated = store.cycleConnectionStatus(id);
        if (updated) {
          showToast(updated.name + ' is now ' + updated.status + '.');
          render();
        }
        break;
      }
      case 'delete-connection': {
        store.deleteConnection(id);
        showToast('Connection removed.');
        render();
        break;
      }
      case 'open-activity-modal': {
        appState.modal = { type: 'activity', item: null };
        render();
        break;
      }
      case 'edit-activity': {
        const item = store.loadState().activities.find(function (a) { return a.id === id; });
        if (item) {
          appState.modal = { type: 'activity', item: item };
          render();
        }
        break;
      }
      case 'toggle-activity-btn': {
        const act = store.toggleActivityComplete(id);
        if (act) {
          showToast(act.status === 'Completed' ? 'Activity marked completed!' : 'Activity reopened.');
          render();
        }
        break;
      }
      case 'delete-activity': {
        store.deleteActivity(id);
        showToast('Activity deleted.');
        render();
        break;
      }
      case 'open-goal-modal': {
        appState.modal = { type: 'goal', item: null };
        render();
        break;
      }
      case 'edit-goal': {
        const item = store.loadState().goals.find(function (g) { return g.id === id; });
        if (item) {
          appState.modal = { type: 'goal', item: item };
          render();
        }
        break;
      }
      case 'goal-inc': {
        const g = store.adjustGoalProgress(id, 1);
        if (g) {
          showToast('Goal updated: ' + g.currentValue + '/' + g.targetValue + ' ' + g.unit);
          render();
        }
        break;
      }
      case 'goal-dec': {
        const g = store.adjustGoalProgress(id, -1);
        if (g) {
          showToast('Goal updated: ' + g.currentValue + '/' + g.targetValue + ' ' + g.unit);
          render();
        }
        break;
      }
      case 'mark-goal-achieved': {
        const g = store.markGoalAchieved(id);
        if (g) {
          showToast('Goal marked Achieved!');
          render();
        }
        break;
      }
      case 'delete-goal': {
        store.deleteGoal(id);
        showToast('Development goal deleted.');
        render();
        break;
      }
      case 'open-log-modal': {
        appState.modal = { type: 'log', item: null };
        render();
        break;
      }
      case 'delete-log': {
        store.deleteProgressLog(id);
        showToast('Participation record removed.');
        render();
        break;
      }
      case 'open-observation-modal': {
        appState.modal = { type: 'observation', item: null };
        render();
        break;
      }
      case 'delete-observation': {
        store.deleteObservation(id);
        showToast('Entry removed.');
        render();
        break;
      }
      case 'set-progress-range': {
        appState.filters.progressRange = actionEl.getAttribute('data-range') || '30';
        render();
        break;
      }
      case 'set-report-period': {
        appState.filters.reportPeriod = actionEl.getAttribute('data-period') || 'weekly';
        render();
        break;
      }
      case 'print-report': {
        global.print();
        break;
      }
      case 'download-pdf': {
        const prefs = store.loadPrefs();
        const report = store.getReportData(appState.filters.reportPeriod || 'weekly', prefs.activeLearner);
        const filename = global.MAPLE_CONNECT_PDF.downloadGrowthReportPdf(report);
        showToast('Downloaded ' + filename);
        break;
      }
      default:
        break;
    }
  }

  function handleChange(e) {
    const store = global.MAPLE_CONNECT_STORE;
    const target = e.target;

    const customWrapId = target.getAttribute && target.getAttribute('data-custom-target');
    if (customWrapId) {
      const wrap = document.getElementById(customWrapId);
      if (wrap) {
        wrap.classList.toggle('hidden', target.value !== '__custom__');
      }
      return;
    }

    if (target.id === 'global-learner-filter') {
      const prefs = store.loadPrefs();
      prefs.activeLearner = target.value;
      store.savePrefs(prefs);
      render();
      return;
    }
    if (target.id === 'conn-role-filter') {
      appState.filters.connRole = target.value;
      render();
      return;
    }
    if (target.id === 'act-status-filter') {
      appState.filters.actStatus = target.value;
      render();
      return;
    }
    if (target.id === 'act-category-filter') {
      appState.filters.actCategory = target.value;
      render();
      return;
    }
    if (target.id === 'goal-domain-filter') {
      appState.filters.goalDomain = target.value;
      render();
      return;
    }
    if (target.id === 'goal-status-filter') {
      appState.filters.goalStatus = target.value;
      render();
      return;
    }

    const action = target.getAttribute('data-action');
    const id = target.getAttribute('data-id');
    if (action === 'toggle-activity') {
      const act = store.toggleActivityComplete(id);
      if (act) {
        showToast(act.status === 'Completed' ? 'Activity marked completed!' : 'Activity reopened.');
        render();
      }
      return;
    }
    if (action === 'goal-slider') {
      store.updateGoal(id, { currentValue: Number(target.value) });
      render();
    }
  }

  function handleInput(e) {
    const target = e.target;
    if (target.id === 'conn-search-input' || target.id === 'act-search-input') {
      const cursorPos = target.selectionStart;
      const inputId = target.id;
      if (inputId === 'conn-search-input') appState.filters.connSearch = target.value;
      if (inputId === 'act-search-input') appState.filters.actSearch = target.value;
      render();
      const refreshed = document.getElementById(inputId);
      if (refreshed) {
        refreshed.focus();
        try {
          refreshed.setSelectionRange(cursorPos, cursorPos);
        } catch (err) {
          // ignore
        }
      }
    }
  }

  function handleSubmit(e) {
    const form = e.target;
    const store = global.MAPLE_CONNECT_STORE;

    if (form.id === 'login-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const res = store.login(fd.get('username'), fd.get('password'));
      if (!res.ok) {
        appState.loginError = res.error;
        render();
        return;
      }
      appState.loginError = '';
      appState.route = getRouteFromHash();
      showToast('Welcome to MAPLE CONNECT!');
      render();
      return;
    }

    if (form.id === 'connection-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: fd.get('name'),
        role: fd.get('role'),
        relationship: fd.get('relationship'),
        status: fd.get('status'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        focusArea: fd.get('focusArea'),
        notes: fd.get('notes')
      };
      if (!String(payload.name || '').trim()) return;
      const editId = form.getAttribute('data-id');
      if (editId) {
        store.updateConnection(editId, payload);
        showToast('Connection updated.');
      } else {
        store.addConnection(payload);
        showToast('Connection added.');
      }
      appState.modal = null;
      render();
      return;
    }

    if (form.id === 'activity-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        title: fd.get('title'),
        category: fd.get('category'),
        customCategory: fd.get('customCategory'),
        assignedTo: fd.get('assignedTo'),
        frequency: fd.get('frequency'),
        scheduledDate: fd.get('scheduledDate'),
        duration: fd.get('duration'),
        priority: fd.get('priority'),
        status: fd.get('status'),
        score: fd.get('score'),
        notes: fd.get('notes')
      };
      if (!String(payload.title || '').trim()) return;
      const editId = form.getAttribute('data-id');
      if (editId) {
        store.updateActivity(editId, payload);
        showToast('Activity updated.');
      } else {
        store.addActivity(payload);
        showToast('Activity created.');
      }
      appState.modal = null;
      render();
      return;
    }

    if (form.id === 'goal-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        title: fd.get('title'),
        domain: fd.get('domain'),
        customDomain: fd.get('customDomain'),
        learner: fd.get('learner'),
        currentValue: fd.get('currentValue'),
        targetValue: fd.get('targetValue'),
        unit: fd.get('unit'),
        targetDate: fd.get('targetDate'),
        status: fd.get('status'),
        notes: fd.get('notes')
      };
      if (!String(payload.title || '').trim()) return;
      const editId = form.getAttribute('data-id');
      if (editId) {
        store.updateGoal(editId, payload);
        showToast('Development goal updated.');
      } else {
        store.addGoal(payload);
        showToast('Development goal created.');
      }
      appState.modal = null;
      render();
      return;
    }

    if (form.id === 'log-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        learner: fd.get('learner'),
        domain: fd.get('domain'),
        customDomain: fd.get('customDomain'),
        date: fd.get('date'),
        durationMinutes: fd.get('durationMinutes'),
        engagementScore: fd.get('engagementScore'),
        note: fd.get('note')
      };
      if (!String(payload.note || '').trim()) return;
      store.addProgressLog(payload);
      appState.modal = null;
      showToast('Participation record saved.');
      render();
      return;
    }

    if (form.id === 'observation-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        type: fd.get('type'),
        learner: fd.get('learner'),
        author: fd.get('author'),
        date: fd.get('date'),
        note: fd.get('note')
      };
      if (!String(payload.note || '').trim()) return;
      store.addObservation(payload);
      appState.modal = null;
      showToast('Observation / recommendation saved.');
      render();
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && appState.modal) {
      appState.modal = null;
      render();
    }
  }

  function init() {
    appState.route = getRouteFromHash();
    document.addEventListener('click', handleClick);
    document.addEventListener('change', handleChange);
    document.addEventListener('input', handleInput);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', handleKeyDown);
    global.addEventListener('hashchange', function () {
      if (global.MAPLE_CONNECT_STORE.getSession()) {
        appState.route = getRouteFromHash();
        render();
      }
    });
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
