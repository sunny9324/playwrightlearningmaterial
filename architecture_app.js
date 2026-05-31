/* ============================================================
   AUTOMATION FRAMEWORK ARCHITECTURES PORTAL — Application Engine
   Handles: routing, rendering, state, search, and persistence
   Decoupled from Playwright-only Portal
   ============================================================ */

(function () {
  'use strict';

  // ——— State ———
  const STATE_KEY = 'arch_mastery_tracking';
  let currentLessonId = null;
  let masteredSet = new Set(JSON.parse(localStorage.getItem(STATE_KEY) || '[]'));
  let activeFilter = 'all';

  // ——— DOM References ———
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const sidebarNav = $('#sidebarNav');
  const sidebar = $('#sidebar');
  const sidebarOverlay = $('#sidebarOverlay');
  const menuToggle = $('#menuToggle');
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');
  const contentContainer = $('#contentContainer');
  const welcomeScreen = $('#welcomeScreen');
  const lessonView = $('#lessonView');
  const lessonHeader = $('#lessonHeader');
  const objectivesList = $('#objectivesList');
  const sectionTabs = $('#sectionTabs');
  const lessonSections = $('#lessonSections');
  const memoryHookEl = $('#memoryHook');
  const questionList = $('#questionList');
  const interviewRing = $('#interviewRing');
  const interviewProgressText = $('#interviewProgressText');
  const interviewFilters = $('#interviewFilters');

  // ——— Initialization ———
  function init() {
    buildSidebar();
    updateGlobalStats();
    bindEvents();

    // Check URL hash for direct lesson link
    const hashId = parseInt(location.hash.replace('#lesson-', ''), 10);
    if (hashId && ARCH_LESSONS_DATA.find(l => l.id === hashId)) {
      navigateToLesson(hashId);
    }
  }

  // ——— Sidebar Construction (Decoupled Flat List) ———
  function buildSidebar() {
    let html = '';
    ARCH_LESSONS_DATA.forEach(lesson => {
      const isAvailable = lesson.sections && lesson.sections.length > 0;
      const lockedClass = isAvailable ? '' : ' locked';
      const completedClass = isLessonCompleted(lesson) ? ' completed' : '';
      html += `
        <div class="lesson-nav-item${lockedClass}${completedClass}" data-lesson-id="${lesson.id}" role="button" tabindex="0" aria-label="Navigate to ${lesson.title}">
          <span class="lesson-nav-icon">${lesson.icon}</span>
          <div class="lesson-nav-info">
            <div class="lesson-nav-number">Lesson ${String(lesson.id).padStart(2, '0')}</div>
            <div class="lesson-nav-title">${lesson.title}</div>
          </div>
          <span class="lesson-nav-check">✓</span>
        </div>`;
    });

    sidebarNav.innerHTML = html;
  }

  function isLessonCompleted(lesson) {
    if (!lesson.interviewQuestions || lesson.interviewQuestions.length === 0) return false;
    return lesson.interviewQuestions.every(q => masteredSet.has(q.id));
  }

  // ——— Navigation ———
  function navigateToLesson(id) {
    const lesson = ARCH_LESSONS_DATA.find(l => l.id === id);
    if (!lesson || !lesson.sections || lesson.sections.length === 0) return;

    currentLessonId = id;
    location.hash = `lesson-${id}`;

    // Update sidebar active state
    $$('.lesson-nav-item').forEach(el => {
      el.classList.toggle('active', parseInt(el.dataset.lessonId, 10) === id);
    });

    // Show lesson view
    welcomeScreen.classList.add('hidden');
    lessonView.classList.remove('hidden');

    renderLessonHeader(lesson);
    renderObjectives(lesson);
    renderSectionTabs(lesson);
    renderSections(lesson);
    renderMemoryHook(lesson);
    renderInterviewQuestions(lesson);
    updateInterviewProgress(lesson);

    // Scroll to top
    contentContainer.scrollTo({ top: 0, behavior: 'smooth' });

    // Close mobile sidebar
    closeSidebar();

    // Trigger animations and syntax highlighting
    requestAnimationFrame(() => {
      $$('.lesson-section', lessonSections).forEach((el, i) => {
        el.style.animationDelay = `${i * 0.08}s`;
      });
    });
    highlightAllCode();
  }

  // ——— Renderers ———
  function renderLessonHeader(lesson) {
    const catClass = lesson.category.toLowerCase().replace(/\s+/g, '-');
    lessonHeader.innerHTML = `
      <div class="lesson-meta">
        <span class="lesson-number">Lesson ${String(lesson.id).padStart(2, '0')}</span>
        <span class="category-badge ${catClass}">${lesson.category}</span>
        <span class="lesson-time">⏱ ${lesson.estimatedTime}</span>
      </div>
      <h2>${lesson.icon} ${lesson.title}</h2>
      <p class="lesson-subtitle">${lesson.subtitle}</p>`;
  }

  function renderObjectives(lesson) {
    objectivesList.innerHTML = lesson.objectives
      .map(obj => `<li>${obj}</li>`)
      .join('');
  }

  function renderSectionTabs(lesson) {
    sectionTabs.innerHTML = lesson.sections
      .map((sec, i) => `<button class="section-tab${i === 0 ? ' active' : ''}" data-section-idx="${i}">${sec.title}</button>`)
      .join('');
  }

  function renderSections(lesson) {
    lessonSections.innerHTML = lesson.sections.map((sec, i) => {
      let codeHTML = '';
      if (sec.codeExamples && sec.codeExamples.length > 0) {
        codeHTML = sec.codeExamples.map(ex => renderCodeExample(ex, lesson.category)).join('');
      }

      return `
        <div class="lesson-section" id="section-${i}">
          <span class="section-anchor" id="sec-anchor-${i}"></span>
          <h3 class="section-title">${sec.title}</h3>
          <div class="section-content">${sec.content}</div>
          ${codeHTML}
        </div>`;
    }).join('');
  }

  // ——— Automatic Language and Label Detector ———
  function detectLanguageAndLabel(code, lessonCategory) {
    const trimmed = code.trim();
    if (trimmed.startsWith('<')) {
      return { lang: 'markup', label: 'XML / Module' };
    }
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      return { lang: 'json', label: 'JSON Module' };
    }
    if (trimmed.startsWith('#') || trimmed.includes('docker-compose') || trimmed.includes('TCShell')) {
      return { lang: 'yaml', label: 'Config / CLI' };
    }
    if (trimmed.includes('import static') || trimmed.includes('import org.') || trimmed.includes('public class') || trimmed.includes('private void') || trimmed.includes('public void') || trimmed.includes('@Test')) {
      return { lang: 'java', label: 'Java' };
    }
    // Fallback by lesson category
    if (lessonCategory === 'RestAssured' || lessonCategory === 'Selenium') {
      return { lang: 'java', label: 'Java' };
    }
    if (lessonCategory === 'Playwright') {
      return { lang: 'typescript', label: 'Playwright (TS)' };
    }
    if (lessonCategory === 'Appium') {
      return { lang: 'typescript', label: 'WebdriverIO (TS)' };
    }
    return { lang: 'typescript', label: 'TypeScript' };
  }

  function renderCodeExample(ex, lessonCategory) {
    const code = ex.typescript || '';
    const { lang, label } = detectLanguageAndLabel(code, lessonCategory);
    const descHtml = ex.description ? `<span class="code-example-desc">— ${ex.description}</span>` : '';

    return `
      <div class="code-example">
        <div class="code-example-header">
          <div><span class="code-example-title">${ex.title}</span>${descHtml}</div>
          <div class="code-tabs">
            <span class="code-lang-label">${label}</span>
          </div>
        </div>
        <div class="code-panel active">
          <pre><code class="language-${lang}">${escapeHtml(code)}</code></pre>
        </div>
      </div>`;
  }

  function highlightAllCode() {
    if (typeof Prism !== 'undefined') {
      requestAnimationFrame(() => Prism.highlightAll());
    }
  }

  function renderMemoryHook(lesson) {
    const hook = lesson.memoryHook;
    memoryHookEl.innerHTML = `
      <div class="memory-hook-label">${hook.emoji} Memory Hook</div>
      <h3>${hook.title}</h3>
      <div class="hook-analogy">${hook.analogy}</div>
      <div class="hook-explanation">${hook.explanation}</div>`;
  }

  function renderInterviewQuestions(lesson) {
    const questions = lesson.interviewQuestions || [];
    questionList.innerHTML = questions.map((q, i) => {
      const isMastered = masteredSet.has(q.id);
      return `
        <div class="question-item${isMastered ? ' mastered' : ''}" data-qid="${q.id}" data-difficulty="${q.difficulty}">
          <div class="question-header">
            <span class="question-number">Q${String(i + 1).padStart(2, '0')}</span>
            <span class="question-text">${q.question}</span>
            <span class="difficulty-dot ${q.difficulty}" title="${q.difficulty}"></span>
            <button class="mastery-btn" aria-label="Mark as mastered" title="Toggle mastered">✓</button>
            <span class="question-toggle">▾</span>
          </div>
          <div class="question-answer">
            <div class="answer-content">${q.answer}</div>
          </div>
        </div>`;
    }).join('');

    applyFilter();
  }

  // ——— Interview Progress ———
  function updateInterviewProgress(lesson) {
    const questions = lesson ? (lesson.interviewQuestions || []) : [];
    const total = questions.length;
    const mastered = questions.filter(q => masteredSet.has(q.id)).length;
    const pct = total === 0 ? 0 : mastered / total;
    const circumference = 97.4; // 2 * PI * 15.5

    interviewRing.setAttribute('stroke-dashoffset', circumference * (1 - pct));
    interviewProgressText.textContent = `${mastered} / ${total} mastered`;
  }

  function updateGlobalStats() {
    const availableLessons = ARCH_LESSONS_DATA.filter(l => l.sections && l.sections.length > 0);
    const completedLessons = availableLessons.filter(l => isLessonCompleted(l));
    const totalQuestions = ARCH_LESSONS_DATA.reduce((sum, l) => sum + (l.interviewQuestions ? l.interviewQuestions.length : 0), 0);

    // Sidebar progress
    const lessonPct = availableLessons.length > 0 ? Math.round((completedLessons.length / availableLessons.length) * 100) : 0;
    const qaPct = totalQuestions > 0 ? Math.round((masteredSet.size / totalQuestions) * 100) : 0;

    $('#syllabusProgressVal').textContent = `${lessonPct}%`;
    $('#syllabusProgressBar').style.width = `${lessonPct}%`;
    $('#qaProgressVal').textContent = `${masteredSet.size} / ${totalQuestions}`;
    $('#qaProgressBar').style.width = `${qaPct}%`;

    // Top bar stats
    $('#statLessonsAvailable').textContent = availableLessons.length;
    $('#statMastered').textContent = masteredSet.size;
  }

  // ——— Search ———
  function performSearch(query) {
    if (!query || query.length < 2) {
      searchResults.classList.remove('visible');
      return;
    }

    const lowerQ = query.toLowerCase();
    const results = [];

    ARCH_LESSONS_DATA.forEach(lesson => {
      if (!lesson.sections || lesson.sections.length === 0) return;

      // Match lesson title
      if (lesson.title.toLowerCase().includes(lowerQ)) {
        results.push({
          type: 'Lesson',
          title: lesson.title,
          context: lesson.subtitle,
          lessonId: lesson.id,
        });
      }

      // Match section titles
      lesson.sections.forEach((sec, si) => {
        if (sec.title.toLowerCase().includes(lowerQ)) {
          results.push({
            type: 'Section',
            title: sec.title,
            context: `Lesson ${lesson.id}: ${lesson.title}`,
            lessonId: lesson.id,
            sectionIdx: si,
          });
        }
      });

      // Match interview questions
      (lesson.interviewQuestions || []).forEach(q => {
        if (q.question.toLowerCase().includes(lowerQ)) {
          results.push({
            type: 'Interview Q',
            title: q.question,
            context: `Lesson ${lesson.id}: ${lesson.title}`,
            lessonId: lesson.id,
            qid: q.id,
          });
        }
      });
    });

    if (results.length === 0) {
      searchResults.innerHTML = '<div class="no-results">No results found.</div>';
    } else {
      searchResults.innerHTML = results.slice(0, 15).map(r => `
        <div class="search-result-item" data-lesson-id="${r.lessonId}" data-section-idx="${r.sectionIdx ?? ''}" data-qid="${r.qid || ''}">
          <div class="result-type">${r.type}</div>
          <div class="result-title">${highlightMatch(r.title, lowerQ)}</div>
          <div class="result-context">${r.context}</div>
        </div>`).join('');
    }

    searchResults.classList.add('visible');
  }

  function highlightMatch(text, query) {
    const idx = text.toLowerCase().indexOf(query);
    if (idx === -1) return text;
    return text.slice(0, idx) + '<strong>' + text.slice(idx, idx + query.length) + '</strong>' + text.slice(idx + query.length);
  }

  // ——— Filter Questions by Difficulty ———
  function applyFilter() {
    $$('.question-item', questionList).forEach(el => {
      if (activeFilter === 'all' || el.dataset.difficulty === activeFilter) {
        el.style.display = '';
      } else {
        el.style.display = 'none';
      }
    });
  }

  // ——— Persistence ———
  function saveMasteredState() {
    localStorage.setItem(STATE_KEY, JSON.stringify([...masteredSet]));
  }

  // ——— Event Binding ———
  function bindEvents() {
    // Sidebar lesson navigation
    sidebarNav.addEventListener('click', e => {
      const item = e.target.closest('.lesson-nav-item');
      if (!item || item.classList.contains('locked')) return;
      navigateToLesson(parseInt(item.dataset.lessonId, 10));
    });

    sidebarNav.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        const item = e.target.closest('.lesson-nav-item');
        if (item && !item.classList.contains('locked')) {
          navigateToLesson(parseInt(item.dataset.lessonId, 10));
        }
      }
    });

    // Welcome start button
    $('#startBtn').addEventListener('click', () => {
      navigateToLesson(1);
    });

    // Mobile menu toggle
    menuToggle.addEventListener('click', toggleSidebar);
    sidebarOverlay.addEventListener('click', closeSidebar);

    // Search
    let searchTimeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => performSearch(searchInput.value.trim()), 200);
    });

    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim().length >= 2) performSearch(searchInput.value.trim());
    });

    document.addEventListener('click', e => {
      if (!$('#searchContainer').contains(e.target)) {
        searchResults.classList.remove('visible');
      }
    });

    // Search result click
    searchResults.addEventListener('click', e => {
      const item = e.target.closest('.search-result-item');
      if (!item) return;
      const lessonId = parseInt(item.dataset.lessonId, 10);
      navigateToLesson(lessonId);

      // Scroll to section if applicable
      const secIdx = item.dataset.sectionIdx;
      if (secIdx !== '') {
        setTimeout(() => {
          const anchor = $(`#sec-anchor-${secIdx}`);
          if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }

      // Open question if applicable
      const qid = item.dataset.qid;
      if (qid) {
        setTimeout(() => {
          const qEl = $(`.question-item[data-qid="${qid}"]`);
          if (qEl) {
            qEl.classList.add('open');
            qEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 300);
      }

      searchResults.classList.remove('visible');
      searchInput.value = '';
    });

    // Section tab navigation
    sectionTabs.addEventListener('click', e => {
      const tab = e.target.closest('.section-tab');
      if (!tab) return;
      const idx = parseInt(tab.dataset.sectionIdx, 10);

      $$('.section-tab', sectionTabs).forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const anchor = $(`#sec-anchor-${idx}`);
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Question accordion toggle
    questionList.addEventListener('click', e => {
      // Mastery button
      const masteryBtn = e.target.closest('.mastery-btn');
      if (masteryBtn) {
        e.stopPropagation();
        const item = masteryBtn.closest('.question-item');
        const qid = item.dataset.qid;
        if (masteredSet.has(qid)) {
          masteredSet.delete(qid);
          item.classList.remove('mastered');
        } else {
          masteredSet.add(qid);
          item.classList.add('mastered');
        }
        saveMasteredState();
        updateInterviewProgress(ARCH_LESSONS_DATA.find(l => l.id === currentLessonId));
        updateGlobalStats();
        buildSidebar(); // refresh completed checks
        // Re-highlight active
        $$('.lesson-nav-item').forEach(el => {
          el.classList.toggle('active', parseInt(el.dataset.lessonId, 10) === currentLessonId);
        });
        return;
      }

      // Toggle open/close
      const header = e.target.closest('.question-header');
      if (header) {
        const item = header.closest('.question-item');
        item.classList.toggle('open');
        // Re-highlight code in newly opened answers
        if (item.classList.contains('open')) {
          highlightAllCode();
        }
      }
    });

    // Interview difficulty filter
    interviewFilters.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      $$('.filter-btn', interviewFilters).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilter();
    });

    // Hash change
    window.addEventListener('hashchange', () => {
      const hashId = parseInt(location.hash.replace('#lesson-', ''), 10);
      if (hashId && hashId !== currentLessonId) navigateToLesson(hashId);
    });
  }

  // ——— Sidebar Mobile Helpers ———
  function toggleSidebar() {
    sidebar.classList.toggle('open');
    sidebarOverlay.classList.toggle('visible');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('visible');
  }

  // ——— Utilities ———
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // ——— Boot ———
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
