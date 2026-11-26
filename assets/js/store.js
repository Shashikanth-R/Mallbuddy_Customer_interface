/* ==========================================================================
   MallBuddy Data Layer  (window.MBStore)
   Namespaced localStorage persistence, CRUD, seed, versioning, import/export.
   Frontend prototype only — NOT secure, NOT shared across visitors.
   ========================================================================== */
(function (global) {
  'use strict';

  var NS = 'mallbuddy.v1.';
  var VERSION = 1;

  var COLLECTIONS = [
    'superAdmins', 'mallAdmins', 'malls', 'stores', 'offers', 'events',
    'facilities', 'galleries', 'partnerships', 'feedback', 'enquiries',
    'website', 'activityLogs', 'settings'
  ];

  function now() { return new Date().toISOString(); }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) +
      Math.random().toString(36).slice(2, 8);
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(NS + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(NS + key, JSON.stringify(val)); return true; }
    catch (e) { console.error('[MBStore] write failed', key, e); return false; }
  }

  /* ---------------- slug ---------------- */
  function slugify(str) {
    return String(str || '')
      .toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 70) || 'mall';
  }
  function uniqueSlug(base, ignoreId) {
    var s = slugify(base), n = s, i = 2;
    var malls = Store.all('malls');
    while (malls.some(function (m) { return m.slug === n && m.id !== ignoreId; })) {
      n = s + '-' + i; i++;
    }
    return n;
  }

  /* ---------------- seed ---------------- */
  function seedWebsite() {
    return {
      hero: {
        heading: 'Every mall has a story. Make every visit smarter.',
        description: 'Discover a smarter way to explore shopping malls. MallBuddy connects visitors, retailers and mall management through AI-powered assistance, indoor navigation and intelligent retail discovery.',
        ctaText: 'Explore the Platform',
        ctaLink: '#platform',
        image: ''
      },
      about: {
        heading: 'Making malls easier to navigate',
        body: 'MallBuddy is an AI-enabled platform for indoor navigation, retail discovery and digital mall engagement.',
        mission: 'Help every visitor find what they need, faster.',
        vision: 'A more connected mall experience for everyone.'
      },
      explore: { heading: 'Explore Malls', description: 'Malls available in MallBuddy.' },
      partnership: {
        heading: 'Partner with MallBuddy',
        cta: 'Partner With Us',
        benefits: [
          'Connect visitors and retailers',
          'Improve discovery inside the mall',
          'Digital engagement for your mall'
        ]
      },
      footer: {
        description: 'Navigate. Discover. Shop. One intelligent platform connecting mall visitors, retailers and mall management.',
        email: 'kanthrshashi@gmail.com',
        phone: '',
        social: { twitter: '', instagram: '', linkedin: '', facebook: '' }
      },
      sections: [
        { id: 'hero', label: 'Hero', enabled: true },
        { id: 'platform', label: 'Platform Capabilities', enabled: true },
        { id: 'explore', label: 'Explore Malls', enabled: true },
        { id: 'how', label: 'How It Works', enabled: true },
        { id: 'why', label: 'Why MallBuddy', enabled: true },
        { id: 'cta', label: 'Call To Action', enabled: true }
      ],
      featuredMallIds: [],
      updatedAt: now()
    };
  }

  function seed() {
    var mallId = 'mall_elements';
    var data = {
      superAdmins: [{
        id: 'super_001', name: 'MallBuddy Super Admin',
        email: 'super@mallbuddy.local', username: 'superadmin',
        role: 'SUPER_ADMIN', status: 'active', createdAt: now()
      }],
      mallAdmins: [{
        id: 'admin_001', name: 'Elements Demo Admin',
        email: 'admin@elements.local', username: 'mallbuddyadmin',
        role: 'MALL_ADMIN', mallId: mallId, status: 'active',
        lastLogin: null, createdAt: now()
      }],
      malls: [{
        id: mallId, name: 'Elements Mall', slug: 'elements-mall',
        description: 'A demonstration mall for trying the live MallBuddy assistant. Not a contracted partner.',
        category: 'Shopping & Entertainment',
        logo: '', coverImage: '', bannerImage: '', gallery: [],
        address: '', city: 'Demonstration', state: '', country: 'India', postalCode: '',
        mapUrl: '', website: '', contactEmail: '', contactPhone: '',
        operatingHours: '10:00 AM – 10:00 PM',
        partnershipStatus: 'demo', partnershipStart: '', partnershipExpiry: '',
        plan: 'Demo', agreementStatus: 'demo', internalNotes: '',
        featured: false, publicationStatus: 'published',
        brandPrimary: '#2563eb', brandSecondary: '#06b6d4',
        social: { twitter: '', instagram: '', linkedin: '', facebook: '' },
        isDemo: true, createdAt: now(), updatedAt: now()
      }],
      stores: [
        { id: 'store_001', mallId: mallId, name: 'Demo Fashion Store', category: 'Fashion',
          description: 'Sample store for demonstration.', logo: '', floor: 'Level 1',
          location: 'Unit 101', contact: '', phone: '', featured: false, createdAt: now() }
      ],
      offers: [
        { id: 'offer_001', mallId: mallId, title: 'Sample Offer', description: 'Demonstration offer.',
          banner: '', startDate: '', endDate: '', storeIds: [], featured: false,
          publicationStatus: 'published', createdAt: now() }
      ],
      events: [
        { id: 'event_001', mallId: mallId, title: 'Sample Event', description: 'Demonstration event.',
          banner: '', startDate: '', startTime: '', endDate: '', location: '',
          publicationStatus: 'published', createdAt: now() }
      ],
      facilities: [
        { id: 'fac_001', mallId: mallId, name: 'Restrooms', available: true, description: 'All levels' },
        { id: 'fac_002', mallId: mallId, name: 'Customer Service', available: true, description: 'Ground floor' },
        { id: 'fac_003', mallId: mallId, name: 'Food Court', available: true, description: 'Level 3' }
      ],
      galleries: [],
      partnerships: [
        { id: 'part_001', mallName: 'Phoenix Marketcity Bengaluru', contactPerson: 'Demo Contact',
          email: 'contact@phoenixdemo.local', phone: '', location: 'Bengaluru, Karnataka',
          website: '', message: 'Interested in partnering with MallBuddy.',
          status: 'new', internalNotes: '', submittedAt: now() }
      ],
      feedback: [
        { id: 'fb_001', mallId: null, name: 'Demo Visitor', email: '', category: 'Website Experience',
          rating: 5, message: 'Great experience overall.', suggestions: '',
          status: 'new', internalNotes: '', submittedAt: now() }
      ],
      enquiries: [
        { id: 'enq_001', name: 'Demo Visitor', email: 'visitor@demo.local', phone: '',
          subject: 'Question about malls', message: 'How do I list my mall?',
          status: 'new', submittedAt: now() }
      ],
      website: seedWebsite(),
      activityLogs: [
        { id: 'log_001', action: 'Demo data initialized', role: 'SYSTEM', mallId: null,
          description: 'Prototype sample data loaded.', timestamp: now() }
      ],
      settings: {
        platformName: 'MallBuddy',
        supportEmail: 'kanthrshashi@gmail.com',
        sessionTimeoutMin: 30,
        demoMode: true
      }
    };
    return data;
  }

  /* ---------------- init ---------------- */
  var initialized = false;
  function init(force) {
    if (initialized && !force) return;
    var seeded = read('_seeded', false);
    if (!seeded) {
      COLLECTIONS.forEach(function (c) {
        if (read(c, null) == null) {
          var s = seed();
          write(c, s[c]);
        }
      });
      write('_seeded', true);
      write('_version', VERSION);
    } else {
      // ensure any new collections exist without overwriting existing data
      var s2 = seed();
      COLLECTIONS.forEach(function (c) { if (read(c, null) == null) write(c, s2[c]); });
      var mallAdmins = read('mallAdmins', []);
      var demoAdmin = mallAdmins.filter(function (admin) {
        return admin.id === 'admin_001' && admin.username === 'elementsadmin';
      })[0];
      if (demoAdmin) {
        demoAdmin.username = 'mallbuddyadmin';
        write('mallAdmins', mallAdmins);
      }
    }
    initialized = true;
  }

  /* ---------------- generic CRUD ---------------- */
  function all(coll) { init(); return read(coll, []) || []; }
  function get(coll, id) {
    return all(coll).filter(function (r) { return r.id === id; })[0] || null;
  }
  function insert(coll, rec) {
    init();
    var list = all(coll);
    if (!rec.id) rec.id = uid(coll.slice(0, 3));
    if (!rec.createdAt) rec.createdAt = now();
    rec.updatedAt = now();
    list.push(rec);
    write(coll, list);
    return rec;
  }
  function update(coll, id, patch) {
    init();
    var list = all(coll), found = false;
    list = list.map(function (r) {
      if (r.id === id) { found = true; return Object.assign({}, r, patch, { updatedAt: now() }); }
      return r;
    });
    if (found) write(coll, list);
    return found;
  }
  function remove(coll, id) {
    init();
    var list = all(coll).filter(function (r) { return r.id !== id; });
    write(coll, list);
    return true;
  }
  function byMall(coll, mallId) {
    return all(coll).filter(function (r) { return r.mallId === mallId; });
  }

  /* ---------------- activity log ---------------- */
  function log(action, role, mallId, description) {
    insert('activityLogs', {
      action: action, role: role || 'SYSTEM', mallId: mallId || null,
      description: description || '', timestamp: now()
    });
  }

  /* ---------------- settings ---------------- */
  function settings() { init(); return read('settings', {}) || {}; }
  function saveSettings(patch) {
    init();
    var s = Object.assign({}, settings(), patch);
    write('settings', s); return s;
  }

  /* ---------------- website ---------------- */
  function website() { init(); return read('website', null) || seedWebsite(); }
  function saveWebsite(w) { init(); write('website', w); log('Website content updated', 'SUPER_ADMIN', null, 'Public website content saved.'); }

  /* ---------------- public helpers ---------------- */
  function publishedMalls() {
    return all('malls').filter(function (m) { return m.publicationStatus === 'published'; });
  }
  function mallBySlug(slug) {
    return all('malls').filter(function (m) { return m.slug === slug; })[0] || null;
  }
  function featuredMalls() {
    var w = website();
    var ids = w.featuredMallIds || [];
    var list = ids.map(function (id) { return get('malls', id); })
      .filter(Boolean).filter(function (m) { return m.publicationStatus === 'published'; });
    if (list.length) return list;
    return publishedMalls().filter(function (m) { return m.featured; });
  }

  /* ---------------- import / export / reset ---------------- */
  function exportAll() {
    init();
    var out = { _version: VERSION, _exportedAt: now() };
    COLLECTIONS.forEach(function (c) { out[c] = all(c); });
    return out;
  }
  function importAll(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('Invalid import file');
    COLLECTIONS.forEach(function (c) { if (Array.isArray(obj[c])) write(c, obj[c]); });
    write('_seeded', true); write('_version', VERSION);
    log('Data imported', 'SUPER_ADMIN', null, 'Prototype data imported from JSON.');
  }
  function reset() {
    COLLECTIONS.forEach(function (c) { try { localStorage.removeItem(NS + c); } catch (e) {} });
    try { localStorage.removeItem(NS + '_seeded'); localStorage.removeItem(NS + '_version'); } catch (e) {}
    initialized = false; init(true);
  }

  global.MBStore = {
    NS: NS, VERSION: VERSION, COLLECTIONS: COLLECTIONS,
    init: init, all: all, get: get, insert: insert, update: update, remove: remove,
    byMall: byMall, slugify: slugify, uniqueSlug: uniqueSlug,
    log: log, settings: settings, saveSettings: saveSettings,
    website: website, saveWebsite: saveWebsite,
    publishedMalls: publishedMalls, mallBySlug: mallBySlug, featuredMalls: featuredMalls,
    exportAll: exportAll, importAll: importAll, reset: reset,
    now: now, uid: uid
  };
})(window);