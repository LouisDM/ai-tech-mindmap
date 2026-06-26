/* ===== AI Tech Mindmap — Docs Page Logic ===== */

(function () {
  'use strict';

  // --- DOM refs ---
  const sidebarNav = document.getElementById('sidebarNav');
  const articleBody = document.getElementById('articleBody');
  const articleNav = document.getElementById('articleNav');
  const tocList = document.getElementById('tocList');
  const searchInput = document.getElementById('searchInput');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const themeToggle = document.getElementById('themeToggle');

  // --- State ---
  let allArticles = []; // flat list: { branchLabel, branchIcon, branchColor, child, index }
  let currentIndex = 0;

  // --- Project label map ---
  const PROJECT_LABELS = {
    'ai-coding': 'AI 编码实战',
    'fast_build_app': '快速构建应用',
    'ai_project_template': '项目模板',
    'pixel-perfect': '像素级还原'
  };
  const PROJECT_COLORS = {
    'ai-coding': '#0ea5e9',
    'fast_build_app': '#f59e0b',
    'ai_project_template': '#8b5cf6',
    'pixel-perfect': '#ec4899'
  };

  // --- Init ---
  function init() {
    const data = window.MINDMAP_DATA;
    if (!data) return;

    // Build flat article list
    data.branches.forEach(branch => {
      (branch.children || []).forEach(child => {
        allArticles.push({
          branchLabel: branch.label,
          branchIcon: branch.icon,
          branchColor: branch.color,
          child: child,
          index: allArticles.length
        });
      });
    });

    renderSidebar(data);
    initTheme();
    bindEvents();

    // Load article from hash or first
    const hash = location.hash.slice(1);
    const idx = allArticles.findIndex(a => a.child.id === hash);
    loadArticle(idx >= 0 ? idx : 0);
  }

  // --- Render Sidebar ---
  function renderSidebar(data) {
    let html = '';
    data.branches.forEach(branch => {
      html += `<div class="sidebar-group">`;
      html += `<div class="sidebar-group-header">
        <span class="sidebar-group-icon">${branch.icon}</span>
        <span>${escapeHtml(branch.label)}</span>
      </div>`;
      html += `<ul class="sidebar-group-items">`;
      (branch.children || []).forEach(child => {
        const idx = allArticles.findIndex(a => a.child.id === child.id);
        html += `<li>
          <a class="sidebar-item" data-index="${idx}" data-id="${child.id}" href="#${child.id}">
            <span class="sidebar-item-icon" style="color:${branch.color}">●</span>
            <span>${escapeHtml(child.label)}</span>
          </a>
        </li>`;
      });
      html += `</ul></div>`;
    });
    sidebarNav.innerHTML = html;
  }

  // --- Load Article ---
  function loadArticle(index) {
    if (index < 0 || index >= allArticles.length) return;
    currentIndex = index;
    const art = allArticles[index];
    const child = art.child;
    const detail = child.detail || {};

    // Update hash
    history.replaceState(null, '', '#' + child.id);

    // Update sidebar active
    sidebarNav.querySelectorAll('.sidebar-item').forEach(el => {
      el.classList.toggle('active', parseInt(el.dataset.index) === index);
    });

    // Scroll sidebar active item into view
    const activeItem = sidebarNav.querySelector('.sidebar-item.active');
    if (activeItem) {
      activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    // Build article HTML
    let html = '';

    // Breadcrumb
    html += `<p class="article-breadcrumb">${art.branchIcon} ${escapeHtml(art.branchLabel)}</p>`;

    // Title
    html += `<h1 class="article-title">${escapeHtml(child.label)}</h1>`;

    // Tags
    if (child.tags && child.tags.length) {
      html += `<div class="article-tags">`;
      child.tags.forEach(t => {
        const color = PROJECT_COLORS[t] || '#a3a3a3';
        const label = PROJECT_LABELS[t] || t;
        html += `<span class="article-tag" style="border-color:${color}33;color:${color}">${label}</span>`;
      });
      html += `</div>`;
    }

    // Summary
    if (detail.summary) {
      html += `<p class="article-subtitle">${escapeHtml(detail.summary)}</p>`;
    }

    // Key Points
    if (detail.keyPoints && detail.keyPoints.length) {
      html += `<section class="article-section" id="sec-keypoints">`;
      html += `<h2>核心要点</h2>`;
      html += `<ul>`;
      detail.keyPoints.forEach(kp => {
        html += `<li>${escapeHtml(kp)}</li>`;
      });
      html += `</ul></section>`;
    }

    // Code Example
    if (detail.codeExample) {
      html += `<section class="article-section" id="sec-code">`;
      html += `<h2>代码示例</h2>`;
      html += `<div class="code-block"><code>${escapeHtml(detail.codeExample)}</code></div>`;
      html += `</section>`;
    }

    // Anti-pattern
    if (detail.antiPattern) {
      html += `<section class="article-section" id="sec-anti">`;
      html += `<h2>反模式</h2>`;
      html += `<div class="callout-warning">`;
      html += `<div class="callout-warning-title">⚠ 避免这样做</div>`;
      html += `<p>${escapeHtml(detail.antiPattern)}</p>`;
      html += `</div></section>`;
    }

    articleBody.innerHTML = html;

    // Re-trigger animation
    articleBody.style.animation = 'none';
    articleBody.offsetHeight; // force reflow
    articleBody.style.animation = '';

    // Build TOC
    renderTOC();

    // Build prev/next nav
    renderArticleNav();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Close mobile sidebar
    closeSidebar();
  }

  // --- Render TOC ---
  function renderTOC() {
    const sections = articleBody.querySelectorAll('.article-section h2');
    let html = '';
    sections.forEach(h2 => {
      const section = h2.closest('.article-section');
      const id = section.id;
      html += `<li><a class="toc-item" data-target="${id}" href="#${id}">${h2.textContent}</a></li>`;
    });
    tocList.innerHTML = html;
  }

  // --- Render Prev/Next ---
  function renderArticleNav() {
    let html = '';
    if (currentIndex > 0) {
      const prev = allArticles[currentIndex - 1];
      html += `<a class="article-nav-card prev" data-index="${currentIndex - 1}">
        <span class="article-nav-label">← 上一篇</span>
        <span class="article-nav-title">${escapeHtml(prev.child.label)}</span>
      </a>`;
    } else {
      html += `<div></div>`;
    }
    if (currentIndex < allArticles.length - 1) {
      const next = allArticles[currentIndex + 1];
      html += `<a class="article-nav-card next" data-index="${currentIndex + 1}">
        <span class="article-nav-label">下一篇 →</span>
        <span class="article-nav-title">${escapeHtml(next.child.label)}</span>
      </a>`;
    }
    articleNav.innerHTML = html;
  }

  // --- Search ---
  let searchResults = null;
  function createSearchResults() {
    searchResults = document.createElement('div');
    searchResults.className = 'search-results';
    searchResults.id = 'searchResults';
    document.body.appendChild(searchResults);
  }

  function performSearch(query) {
    if (!searchResults) createSearchResults();
    if (!query) { searchResults.classList.remove('visible'); return; }

    const q = query.toLowerCase();
    const matches = allArticles.filter(a => {
      const d = a.child.detail || {};
      return a.child.label.toLowerCase().includes(q) ||
             a.branchLabel.toLowerCase().includes(q) ||
             (d.summary || '').toLowerCase().includes(q) ||
             (d.keyPoints || []).some(kp => kp.toLowerCase().includes(q));
    }).slice(0, 8);

    if (matches.length === 0) {
      searchResults.innerHTML = `<div class="search-empty">没有找到匹配的文档</div>`;
    } else {
      searchResults.innerHTML = matches.map(a => {
        const d = a.child.detail || {};
        return `<div class="search-result-item" data-index="${a.index}">
          <div class="search-result-title">${escapeHtml(a.child.label)}</div>
          <div class="search-result-parent">${a.branchIcon} ${escapeHtml(a.branchLabel)}</div>
          ${d.summary ? `<div class="search-result-summary">${escapeHtml(d.summary)}</div>` : ''}
        </div>`;
      }).join('');
    }
    searchResults.classList.add('visible');
  }

  // --- Theme ---
  function initTheme() {
    const saved = localStorage.getItem('docs-theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }
  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('docs-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('docs-theme', 'dark');
    }
  }

  // --- Mobile Sidebar ---
  function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('visible');
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('visible');
  }

  // --- Scroll spy for TOC ---
  function updateTOCHighlight() {
    const sections = articleBody.querySelectorAll('.article-section');
    const scrollY = window.scrollY + 100;
    let activeId = '';

    sections.forEach(sec => {
      if (sec.offsetTop <= scrollY) {
        activeId = sec.id;
      }
    });

    tocList.querySelectorAll('.toc-item').forEach(item => {
      item.classList.toggle('active', item.dataset.target === activeId);
    });
  }

  // --- Events ---
  function bindEvents() {
    // Sidebar navigation click
    sidebarNav.addEventListener('click', function (e) {
      const item = e.target.closest('.sidebar-item');
      if (!item) return;
      e.preventDefault();
      loadArticle(parseInt(item.dataset.index));
    });

    // Article prev/next click
    articleNav.addEventListener('click', function (e) {
      const card = e.target.closest('.article-nav-card');
      if (!card) return;
      e.preventDefault();
      loadArticle(parseInt(card.dataset.index));
    });

    // TOC click
    tocList.addEventListener('click', function (e) {
      const item = e.target.closest('.toc-item');
      if (!item) return;
      e.preventDefault();
      const target = document.getElementById(item.dataset.target);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Search
    let searchTimeout;
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => performSearch(this.value.trim()), 150);
    });
    searchInput.addEventListener('focus', function () {
      if (this.value.trim()) performSearch(this.value.trim());
    });
    document.addEventListener('click', function (e) {
      if (searchResults && !e.target.closest('.search-results') && !e.target.closest('.search-box')) {
        searchResults.classList.remove('visible');
      }
    });
    // Search result click
    document.addEventListener('click', function (e) {
      const item = e.target.closest('.search-result-item');
      if (!item) return;
      loadArticle(parseInt(item.dataset.index));
      searchInput.value = '';
      if (searchResults) searchResults.classList.remove('visible');
    });

    // Keyboard shortcut ⌘K
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
      if (e.key === 'Escape') {
        if (searchResults) searchResults.classList.remove('visible');
        searchInput.blur();
      }
    });

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Mobile sidebar
    sidebarToggle.addEventListener('click', function () {
      if (sidebar.classList.contains('open')) closeSidebar();
      else openSidebar();
    });
    sidebarOverlay.addEventListener('click', closeSidebar);

    // Scroll spy
    let scrollRAF;
    window.addEventListener('scroll', function () {
      cancelAnimationFrame(scrollRAF);
      scrollRAF = requestAnimationFrame(updateTOCHighlight);
    }, { passive: true });

    // Hash change
    window.addEventListener('hashchange', function () {
      const hash = location.hash.slice(1);
      const idx = allArticles.findIndex(a => a.child.id === hash);
      if (idx >= 0 && idx !== currentIndex) loadArticle(idx);
    });
  }

  // --- Helpers ---
  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Boot ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
