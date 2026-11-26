/* ==========================================================================
   MallBuddy Admin Shared Runtime  (window.MBApp)
   Session/auth (DEMO ONLY), RBAC guards, router, UI helpers, icons, charts.
   SECURITY: frontend-only. Not tamper-proof. Do not use real credentials.
   ========================================================================== */
(function (global) {
  'use strict';
  var S = global.MBStore;
  var SESSION_KEY = 'mallbuddy.session';

  /* ---------------- DOM helpers (SAFE: textContent, no raw user HTML) ------- */
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k]; // only for static trusted icons
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (k === 'dataset') Object.keys(attrs[k]).forEach(function (d) { e.dataset[d] = attrs[k][d]; });
      else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c == null) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }

  /* ---------------- Icons (inline SVG, trusted static) --------------------- */
  var ICONS = {
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
    mall: '<path d="M3 21h18M4 21V8l8-5 8 5v13M9 21v-6h6v6"/>',
    handshake: '<path d="M2 12l4-4 4 4 2-2 2 2 4-4 4 4M6 8l3-3 3 3M18 8l-3-3"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M17 11a2.5 2.5 0 100-5M21 20c0-2-1-4-3-4"/>',
    store: '<path d="M4 10h16l-1-6H5zM4 10v10h16V10M9 20v-6h6v6"/>',
    tag: '<path d="M20 12l-8 8-8-8V4h8z"/><circle cx="8" cy="8" r="1.3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',
    facility: '<path d="M12 2l9 5v10l-9 5-9-5V7zM12 7v10M8 9l8 6M16 9l-8 6"/>',
    home: '<path d="M3 11l9-8 9 8M5 9v12h14V9"/>',
    content: '<path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"/>',
    star: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9L3.5 9.2l5.9-.9z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    log: '<path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    logout: '<path d="M9 4H4v16h5M16 8l4 4-4 4M20 12H9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3-3"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5h10"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    link: '<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',
    upload: '<path d="M12 21V9M7 13l5-5 5 5M4 4h16"/>',
    refresh: '<path d="M20 11a8 8 0 10-2 6M20 4v7h-7"/>',
    bell: '<path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 004 0"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    warn: '<path d="M12 3l10 17H2z"/><path d="M12 10v4M12 17h.01"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H4V5h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  function icon(name, cls) {
    var svg = '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
    var span = document.createElement('span');
    span.innerHTML = svg;
    return span.firstChild;
  }

  /* ---------------- Session (DEMO) ---------------------------------------- */
  function saveSession(sess) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch (e) {}
  }
  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  // DEMO credential check. Passwords are demo-only, never real.
  var DEMO_PW = 'demo1234';
  function authenticate(role, idOrEmail, password) {
    S.init();
    var rec = null;
    if (role === 'SUPER_ADMIN') {
      rec = S.all('superAdmins').filter(function (a) {
        return a.username === idOrEmail || a.email === idOrEmail;
      })[0];
    } else {
      rec = S.all('mallAdmins').filter(function (a) {
        return a.username === idOrEmail || a.email === idOrEmail;
      })[0];
    }
    if (!rec) return { ok: false, reason: 'invalid' };
    if (rec.status !== 'active') return { ok: false, reason: 'inactive' };
    // DEMO ONLY: accept the shared demo password OR a per-record demoPassword
    var pwOk = password === DEMO_PW || (rec.demoPassword && password === rec.demoPassword);
    if (!pwOk) return { ok: false, reason: 'invalid' };
    var sess = {
      role: rec.role, userId: rec.id, name: rec.name, email: rec.email,
      mallId: rec.mallId || null, loginAt: Date.now(), lastActive: Date.now()
    };
    saveSession(sess);
    if (role === 'MALL_ADMIN') S.update('mallAdmins', rec.id, { lastLogin: S.now() });
    S.log('Administrator logged in', rec.role, rec.mallId || null, rec.name + ' signed in.');
    return { ok: true, session: sess };
  }
  function touch() { var s = getSession(); if (s) { s.lastActive = Date.now(); saveSession(s); } }
  function isExpired() {
    var s = getSession(); if (!s) return true;
    var mins = (S.settings().sessionTimeoutMin || 30);
    return (Date.now() - (s.lastActive || s.loginAt)) > mins * 60000;
  }
  function siteRoot() {
    // Resolve the project root regardless of current subfolder (admin/, mall-admin/, mall/)
    var p = location.pathname.replace(/[^/]*$/, '');
    p = p.replace(/(admin|mall-admin|mall)\/$/, '');
    return p;
  }
  function logout(reason) {
    var s = getSession();
    if (s) S.log('Administrator logged out', s.role, s.mallId, s.name + ' signed out.');
    clearSession();
    var base = siteRoot();
    location.href = base + (s && s.role === 'MALL_ADMIN' ? 'mall-admin/login.html' : 'admin/login.html') + (reason ? ('?reason=' + reason) : '');
  }

  /* ---------------- RBAC guard -------------------------------------------- */
  // requireRole('SUPER_ADMIN') or requireRole('MALL_ADMIN')
  function requireRole(role) {
    S.init();
    var s = getSession();
    var base = siteRoot();
    if (!s) { location.replace(base + (role === 'MALL_ADMIN' ? 'mall-admin/login.html' : 'admin/login.html')); return null; }
    if (isExpired()) { clearSession(); location.replace(base + (role === 'MALL_ADMIN' ? 'mall-admin/login.html?reason=timeout' : 'admin/login.html?reason=timeout')); return null; }
    if (s.role !== role) {
      // wrong role -> send to their own home
      var home = s.role === 'SUPER_ADMIN' ? 'admin/dashboard.html' : 'mall-admin/dashboard.html';
      location.replace(base + home); return null;
    }
    var account = S.get(role === 'SUPER_ADMIN' ? 'superAdmins' : 'mallAdmins', s.userId);
    if (!account || account.status !== 'active' || account.role !== role ||
        (role === 'MALL_ADMIN' && account.mallId !== s.mallId)) {
      clearSession();
      location.replace(base + (role === 'MALL_ADMIN' ? 'mall-admin/login.html?reason=inactive' : 'admin/login.html?reason=inactive'));
      return null;
    }
    touch();
    return s;
  }
  function currentMall() {
    var s = getSession(); if (!s || !s.mallId) return null;
    return S.get('malls', s.mallId);
  }

  /* ---------------- Toast / Modal / Confirm ------------------------------- */
  var toastWrap = null;
  function toast(msg, type) {
    if (!toastWrap) { toastWrap = el('div', { id: 'toast-wrap' }); document.body.appendChild(toastWrap); }
    var t = el('div', { class: 'toast ' + (type || '') }, [
      el('span', { class: 't-ico', text: type === 'ok' ? '✓' : type === 'err' ? '✕' : 'ℹ' }),
      el('span', { text: msg })
    ]);
    toastWrap.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 300); }, 3200);
  }
  function modal(opts) {
    var back = el('div', { class: 'modal-back' });
    var m = el('div', { class: 'modal' + (opts.wide ? ' wide' : '') });
    var body = el('div', { class: 'm-body' });
    (opts.body || []).forEach(function (c) { body.appendChild(typeof c === 'string' ? el('p', { text: c }) : c); });
    var head = el('div', { class: 'm-head' }, [
      el('h3', { text: opts.title || '' }),
      el('button', { class: 'btn ghost sm', text: '✕', onclick: function () { close(); } })
    ]);
    m.appendChild(head); m.appendChild(body);
    if (opts.footer) {
      var foot = el('div', { class: 'm-foot' });
      opts.footer.forEach(function (b) { foot.appendChild(b); });
      m.appendChild(foot);
    }
    back.appendChild(m);
    function close() { back.classList.remove('open'); document.removeEventListener('keydown', onKey); setTimeout(function () { back.remove(); }, 200); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(back);
    requestAnimationFrame(function () { back.classList.add('open'); });
    return { close: close, body: body, modal: m };
  }
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var d = modal({
        title: opts.title || 'Are you sure?',
        body: [el('p', { text: opts.message || 'This action cannot be undone.' })],
        footer: [
          el('button', { class: 'btn ghost', text: opts.cancelText || 'Cancel', onclick: function () { d.close(); resolve(false); } }),
          el('button', { class: 'btn ' + (opts.danger === false ? '' : 'danger'), text: opts.okText || 'Confirm', onclick: function () { d.close(); resolve(true); } })
        ]
      });
    });
  }

  /* ---------------- Formatting -------------------------------------------- */
  function fmtDate(iso) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch (e) { return iso; }
  }
  function fmtDateTime(iso) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return iso; }
  }
  function timeAgo(iso) {
    if (!iso) return '—';
    var diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
  }
  function initials(name) { return String(name || '?').split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }

  function statusBadge(status) {
    var map = {
      active: ['green', 'Active'], published: ['green', 'Published'], new: ['blue', 'New'],
      pending: ['amber', 'Pending'], inactive: ['grey', 'Inactive'], unpublished: ['grey', 'Unpublished'],
      archived: ['grey', 'Archived'], expired: ['red', 'Expired'], rejected: ['red', 'Rejected'],
      approved: ['green', 'Approved'], demo: ['blue', 'Demo'], reviewed: ['blue', 'Reviewed'],
      resolved: ['green', 'Resolved'], draft: ['amber', 'Draft']
    };
    var m = map[status] || ['grey', status || '—'];
    return el('span', { class: 'badge ' + m[0], text: m[1] });
  }

  /* ---------------- Charts (pure CSS/SVG, real data only) ----------------- */
  function barChart(container, data, opts) {
    opts = opts || {};
    clear(container);
    if (!data.length || data.every(function (d) { return !d.value; })) {
      container.appendChild(emptyState('No data yet', opts.emptyMsg || 'There is no data to chart yet.', 'chart'));
      return;
    }
    var max = Math.max.apply(null, data.map(function (d) { return d.value; })) || 1;
    var bars = el('div', { class: 'bars' });
    data.forEach(function (d) {
      var col = el('div', { class: 'bar-col' });
      var h = Math.max(4, Math.round((d.value / max) * 160));
      var bar = el('div', { class: 'bar', style: 'height:' + h + 'px' });
      bar.appendChild(el('span', { class: 'bv', text: d.value }));
      col.appendChild(bar);
      col.appendChild(el('span', { class: 'bar-lbl', text: d.label }));
      bars.appendChild(col);
    });
    container.appendChild(bars);
  }
  function donutChart(container, segments, centerLabel) {
    clear(container);
    var total = segments.reduce(function (a, s) { return a + s.value; }, 0);
    if (!total) { container.appendChild(emptyState('No data yet', 'Nothing to show.', 'chart')); return; }
    var wrap = el('div', { class: 'donut-wrap' });
    var colors = ['#2563eb', '#16a34a', '#f59e0b', '#b4382e', '#0891b2', '#65758b'];
    var acc = 0, stops = [];
    segments.forEach(function (s, i) {
      var start = acc / total * 100; acc += s.value; var end = acc / total * 100;
      stops.push(colors[i % colors.length] + ' ' + start + '% ' + end + '%');
    });
    var donut = el('div', { class: 'donut', style: 'background:conic-gradient(' + stops.join(',') + ')' });
    donut.appendChild(el('div', { class: 'dc' }, [el('b', { text: total }), el('span', { text: centerLabel || 'Total' })]));
    wrap.appendChild(donut);
    var legend = el('div', { class: 'legend' });
    segments.forEach(function (s, i) {
      legend.appendChild(el('div', {}, [
        el('span', { class: 'sw', style: 'background:' + colors[i % colors.length] }),
        el('span', { text: s.label }),
        el('span', { class: 'lv', text: s.value })
      ]));
    });
    wrap.appendChild(legend);
    container.appendChild(wrap);
  }

  /* ---------------- Empty state ------------------------------------------- */
  function emptyState(title, msg, ico, actionLabel, onAction) {
    var box = el('div', { class: 'empty' }, [
      el('div', { class: 'em-ico' }, [icon(ico || 'info')]),
      el('h3', { text: title }),
      el('p', { text: msg })
    ]);
    if (actionLabel && onAction) box.appendChild(el('button', { class: 'btn', text: actionLabel, onclick: onAction }));
    return box;
  }

  /* ---------------- Image upload helper (validated, size-limited) --------- */
  var MAX_IMG = 900 * 1024; // ~900KB per image after base64 (localStorage budget)
  function readImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('No file'));
      if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return reject(new Error('Unsupported image type. Use PNG, JPG, WEBP or GIF.'));
      if (file.size > 700 * 1024) return reject(new Error('Image too large. Max 700KB.'));
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          // downscale to keep localStorage small
          var maxW = 1000, scale = Math.min(1, maxW / img.width);
          var canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          var out = canvas.toDataURL('image/jpeg', 0.82);
          if (out.length > MAX_IMG) return reject(new Error('Image too large after processing. Try a smaller image.'));
          resolve(out);
        };
        img.onerror = function () { reject(new Error('Could not read image')); };
        img.src = r.result;
      };
      r.onerror = function () { reject(new Error('Could not read file')); };
      r.readAsDataURL(file);
    });
  }

  /* ---------------- Clipboard --------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard', 'ok'); },
        function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Copied to clipboard', 'ok'); }
    catch (e) { toast('Copy failed', 'err'); }
    ta.remove();
  }

  /* ---------------- Export helper ----------------------------------------- */
  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  /* ---------------- App shell (sidebar + topbar) -------------------------- */
  function buildShell(opts) {
    // opts: { role, brand, active, nav:[{id,label,icon,group,badge}], user, onNav }
    var sidebar = el('aside', { class: 'sidebar' });
    sidebar.appendChild(el('div', { class: 'brand' }, [
      el('b', { text: 'M' }),
      el('div', {}, [el('span', { text: opts.brand || 'MallBuddy' }), el('small', { text: opts.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Mall Admin' })])
    ]));
    var nav = el('nav');
    var lastGroup = null;
    opts.nav.forEach(function (item) {
      if (item.group && item.group !== lastGroup) {
        nav.appendChild(el('div', { class: 'nav-group-title', text: item.group }));
        lastGroup = item.group;
      }
      var a = el('a', {
        class: 'nav-item' + (item.id === opts.active ? ' active' : '') + (item.danger ? ' danger' : ''),
        href: '#' + item.id,
        onclick: function (e) { e.preventDefault(); if (opts.onNav) opts.onNav(item.id); }
      }, [icon(item.icon || 'grid'), el('span', { text: item.label })]);
      if (item.badge) a.appendChild(el('span', { class: 'badge', text: item.badge }));
      nav.appendChild(a);
    });
    sidebar.appendChild(nav);

    var topbar = el('header', { class: 'topbar' });
    topbar.appendChild(el('button', { class: 'menu-btn', text: '☰', 'aria-label': 'Menu', onclick: function () { sidebar.classList.toggle('open'); } }));
    topbar.appendChild(el('div', { class: 'crumb', html: '<b>' + esc(opts.brand || 'MallBuddy') + '</b> / ' + esc(opts.crumb || '') }));
    topbar.appendChild(el('div', { class: 'spacer' }));
    var user = opts.user || {};
    topbar.appendChild(el('div', { class: 'user' }, [
      el('div', { class: 'avatar', text: initials(user.name) }),
      el('div', { class: 'who' }, [el('b', { text: user.name || '' }), el('span', { text: user.roleLabel || (opts.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Mall Admin') })]),
      el('button', { class: 'btn ghost sm', text: 'Logout', onclick: function () { logout(); } })
    ]));

    var main = el('div', { class: 'main' });
    var content = el('div', { class: 'content', id: 'content' });
    main.appendChild(topbar); main.appendChild(content);
    var app = el('div', { class: 'app' }, [sidebar, main]);
    document.body.appendChild(app);
    return { sidebar: sidebar, content: content, topbar: topbar };
  }

  global.MBApp = {
    el: el, qs: qs, qsa: qsa, clear: clear, esc: esc, icon: icon,
    saveSession: saveSession, getSession: getSession, clearSession: clearSession,
    authenticate: authenticate, touch: touch, isExpired: isExpired, logout: logout,
    requireRole: requireRole, currentMall: currentMall,
    toast: toast, modal: modal, confirm: confirmDialog,
    fmtDate: fmtDate, fmtDateTime: fmtDateTime, timeAgo: timeAgo, initials: initials, statusBadge: statusBadge,
    barChart: barChart, donutChart: donutChart, emptyState: emptyState,
    readImage: readImage, copyText: copyText, download: download,
    buildShell: buildShell, DEMO_PW: DEMO_PW
  };
})(window);