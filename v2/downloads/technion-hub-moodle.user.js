// ==UserScript==
// @name         Technion Hub — סנכרון Moodle אוטומטי (כולל הגשות)
// @namespace    https://saharkandel1-maker.github.io/technion-study-hub/v2/
// @version      1.4.0
// @description  שואב אוטומטית קורסים, מטלות, סטטוס הגשות וציונים מ־Moodle הטכניון אל Technion Hub v2 — בלחיצה אחת, ללא ZIP וללא Drive.
// @match        https://moodle.technion.ac.il/*
// @match        https://moodle24.technion.ac.il/*
// @match        https://moodle25.technion.ac.il/*
// @match        https://moodle26.technion.ac.il/*
// @match        https://moodle27.technion.ac.il/*
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const HUB_URL = 'https://saharkandel1-maker.github.io/technion-study-hub/v2/';

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function extractSap(txt) {
    const m = String(txt || '').match(/\b(\d{6,8})\b/);
    if (!m) return undefined;
    const r = m[1];
    if (r.length === 8) return r;
    if (r.length === 7) return '0' + r;
    if (r.length === 6) return '0' + r.slice(0, 3) + '0' + r.slice(3);
    return undefined;
  }

  function normKey(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9א-ת]+/g, '').slice(0, 56);
  }

  function parseStatus(txt) {
    const t = String(txt || '').trim();
    if (/לא הוגש|טרם הוגש|no submission|not submitted|לא נמסר/i.test(t)) return 'not_submitted';
    if (/טיוטה|draft/i.test(t)) return 'draft';
    if (/הוגש|נשלח|submitted|graded|הושלם|נבדק/i.test(t)) return 'submitted';
    return 'not_submitted';
  }

  function parseGrade(txt) {
    const g = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!g || /^[-–—]+$/.test(g) || /^0(?:\.0+)?(?:\s*%|\s*\/\s*\d+)?$/.test(g)) return undefined;
    return g.slice(0, 24);
  }

  function parseDateCell(txt, fallbackYmd) {
    const m = String(txt || '').match(/(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);
    if (m) {
      const y = m[3].length === 2 ? '20' + m[3] : m[3];
      return `${y}-${pad2(parseInt(m[2], 10))}-${pad2(parseInt(m[1], 10))}`;
    }
    return fallbackYmd;
  }

  async function syncToTechnionHub(btn) {
    const sesskey = (window.M && window.M.cfg && window.M.cfg.sesskey) || '';
    if (!sesskey) {
      alert('התחבר קודם ל־Moodle ונסה שוב.');
      return;
    }
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'שואב קורסים והגשות...';
    }
    const origin = location.origin;
    const now = new Date();
    const todayYmd = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
    const payload = {
      lastUpdated: `${todayYmd} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
      courses: [],
      upcoming: [],
      exams: [],
      announcements: [],
      files: []
    };

    async function ajax(method, args) {
      const r = await fetch(`${origin}/lib/ajax/service.php?sesskey=${encodeURIComponent(sesskey)}&info=${encodeURIComponent(method)}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([{ index: 0, methodname: method, args }])
      });
      if (!r.ok) return null;
      const j = await r.json();
      return j && j[0] && !j[0].error ? j[0].data : null;
    }

    try {
      const cData = await ajax('core_course_get_enrolled_courses_by_timeline_classification', {
        classification: 'inprogress',
        limit: 25,
        offset: 0,
        sort: 'fullname'
      });
      const list = (cData && cData.courses) || [];
      payload.courses = list.map((c) => ({
        courseId: extractSap(`${c.shortname || ''} ${c.fullname || ''}`),
        moodleId: c.id,
        name: c.fullname || c.shortname || `Course ${c.id}`,
        url: c.viewurl || `${origin}/course/view.php?id=${c.id}`
      }));

      const subByUrl = new Map();
      const subByNorm = new Map();
      await Promise.all(
        payload.courses.slice(0, 8).map(async (c) => {
          if (!c.moodleId) return;
          try {
            const r = await fetch(`${origin}/mod/assign/index.php?id=${c.moodleId}`, { credentials: 'same-origin' });
            if (!r.ok) return;
            const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
            doc.querySelectorAll('table tbody tr').forEach((tr) => {
              const a = tr.querySelector('a[href*="/mod/assign/view.php"]');
              if (!a) return;
              const tds = Array.from(tr.querySelectorAll('td'));
              const title = (a.innerText || '').replace(/\s+/g, ' ').trim();
              let status = parseStatus((tds[3] && tds[3].innerText) || (tds[2] && tds[2].innerText) || '');
              const grade = parseGrade((tds[4] && tds[4].innerText) || '');
              if (grade && (status === 'submitted' || status === 'not_submitted')) status = 'graded';
              const info = {
                title,
                url: a.href,
                date: parseDateCell((tds[2] && tds[2].innerText) || '', todayYmd),
                course: c.name,
                courseId: c.courseId,
                submissionStatus: status,
                submitted: status === 'submitted' || status === 'graded',
                grade
              };
              subByUrl.set(a.href, info);
              subByNorm.set(`${c.courseId || ''}_${normKey(title)}`, info);
            });
          } catch {}
        })
      );

      const nowSec = Math.floor(Date.now() / 1000);
      const evData = await ajax('core_calendar_get_action_events_by_timesort', {
        timesortfrom: nowSec - 86400 * 14,
        timesortto: nowSec + 86400 * 90,
        limitnum: 50
      });
      const seen = new Set();
      ((evData && evData.events) || []).forEach((ev) => {
        const ts = ev.timesort || ev.timestart;
        if (!ts) return;
        const d = new Date(ts * 1000);
        const date = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
        const cName = (ev.course && (ev.course.fullname || ev.course.shortname)) || '';
        const title = ev.name || 'מטלה';
        const sap = extractSap(`${cName} ${title}`);
        const link = (ev.action && ev.action.url) || ev.url || '';
        if (/בוחן|מבחן|מועד|midterm|exam/i.test(title)) {
          payload.exams.push({ name: title, date, course: cName, courseId: sap, url: link });
        } else {
          const sub = subByUrl.get(link) || subByNorm.get(`${sap || ''}_${normKey(title)}`);
          if (link) seen.add(link);
          if (sub && sub.url) seen.add(sub.url);
          payload.upcoming.push({
            title,
            date,
            time,
            course: cName,
            courseId: sap,
            url: link,
            kind: 'homework',
            ...(sub && sub.submitted ? { submitted: true } : {}),
            ...(sub && sub.submissionStatus ? { submissionStatus: sub.submissionStatus } : {}),
            ...(sub && sub.grade ? { grade: sub.grade } : {})
          });
        }
      });

      subByUrl.forEach((s, u) => {
        if (seen.has(u)) return;
        if (s.submitted || s.submissionStatus === 'draft') {
          payload.upcoming.push({
            title: s.title,
            date: s.date,
            time: '',
            course: s.course,
            courseId: s.courseId,
            url: s.url,
            kind: 'homework',
            submitted: s.submitted,
            submissionStatus: s.submissionStatus,
            ...(s.grade ? { grade: s.grade } : {})
          });
        }
      });

      const bytes = new TextEncoder().encode(JSON.stringify(payload));
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      window.open(`${HUB_URL}#moodle-import=${b64}`, '_blank');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'סנכרן ל־Technion Hub';
      }
    }
  }

  function injectFloatingButton() {
    if (document.getElementById('th2-moodle-userscript-btn')) return;
    if (!(window.M && window.M.cfg && window.M.cfg.sesskey)) return;
    const btn = document.createElement('button');
    btn.id = 'th2-moodle-userscript-btn';
    btn.textContent = 'סנכרן ל־Technion Hub';
    Object.assign(btn.style, {
      position: 'fixed',
      bottom: '18px',
      left: '18px',
      zIndex: '99999',
      padding: '9px 14px',
      borderRadius: '9px',
      border: '1px solid #1d4ed8',
      background: '#2563eb',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '13px',
      cursor: 'pointer',
      boxShadow: '0 4px 14px rgba(0,0,0,0.22)'
    });
    btn.addEventListener('click', () => syncToTechnionHub(btn));
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectFloatingButton);
  } else {
    injectFloatingButton();
  }
})();
