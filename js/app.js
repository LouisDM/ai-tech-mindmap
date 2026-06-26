/* ===== AI Tech Mindmap — Application Logic ===== */

(function () {
  'use strict';

  // --- Refs ---
  const grid = document.getElementById('branchesGrid');
  const searchInput = document.getElementById('searchInput');
  const filterBar = document.getElementById('filterBar');
  const noResults = document.getElementById('noResults');
  const detailOverlay = document.getElementById('detailOverlay');
  const detailPanel = document.getElementById('detailPanel');
  const detailBody = document.getElementById('detailBody');
  const detailAccentTag = document.getElementById('detailAccentTag');
  const closePanel = document.getElementById('closePanel');

  // View switcher refs
  const viewSwitcher = document.getElementById('viewSwitcher');
  const mindmapContainer = document.getElementById('mindmapContainer');

  // Copilot refs
  const copilotFab = document.getElementById('copilotFab');
  const copilotPanel = document.getElementById('copilotPanel');
  const copilotClose = document.getElementById('copilotClose');
  const copilotMessages = document.getElementById('copilotMessages');
  const copilotInput = document.getElementById('copilotInput');
  const copilotSend = document.getElementById('copilotSend');
  const copilotContext = document.getElementById('copilotContext');
  const copilotContextLabel = document.getElementById('copilotContextLabel');
  const copilotContextClear = document.getElementById('copilotContextClear');

  // --- State ---
  let activeFilter = null; // null = show all
  let searchQuery = '';
  let currentView = 'board'; // 'board' | 'mindmap'

  // Copilot state
  let chatHistory = []; // { role, content }[]
  let currentNodeContext = null; // 当前绑定的知识节点上下文
  let isStreaming = false;

  // --- Project color map ---
  const PROJECT_COLORS = {
    'ai-coding':           '#0ea5e9',
    'fast_build_app':      '#f59e0b',
    'ai_project_template': '#8b5cf6',
    'pixel-perfect':       '#ec4899'
  };

  const PROJECT_LABELS = {
    'ai-coding':           'AI 编码实战',
    'fast_build_app':      '快速构建应用',
    'ai_project_template': '项目模板',
    'pixel-perfect':       '像素级还原'
  };

  // --- Init ---
  function init() {
    if (!window.MINDMAP_DATA) {
      grid.innerHTML = '<p style="text-align:center;padding:80px 0;color:var(--text-muted)">正在加载数据...</p>';
      return;
    }
    renderFilters();
    renderBranches();
    bindEvents();
    updateStats();
  }

  // --- Render filter pills ---
  function renderFilters() {
    const projects = Object.keys(PROJECT_LABELS);
    let html = '';
    projects.forEach(p => {
      html += `<button class="filter-pill" data-project="${p}">
        <span class="pill-dot" style="background:${PROJECT_COLORS[p]}"></span>
        ${PROJECT_LABELS[p]}
      </button>`;
    });
    filterBar.innerHTML = html;
  }

  // --- Render branch cards ---
  function renderBranches() {
    const data = window.MINDMAP_DATA;
    if (!data || !data.branches) return;

    const filtered = getFilteredBranches();
    if (filtered.length === 0) {
      grid.innerHTML = '';
      noResults.style.display = 'block';
      return;
    }
    noResults.style.display = 'none';

    let html = '';
    filtered.forEach((branch, i) => {
      const visibleChildren = getFilteredChildren(branch);
      if (visibleChildren.length === 0 && (searchQuery || activeFilter)) return;

      const iconBg = hexToRgba(branch.color, 0.10);
      html += `<article class="branch-card animate-in animate-delay-${i + 1}" data-branch-id="${branch.id}">
        <div class="branch-header">
          <div class="branch-icon" style="background:${iconBg}">${branch.icon}</div>
          <div>
            <div class="branch-label">${branch.label}</div>
            <div class="branch-count">${visibleChildren.length} 条洞见</div>
          </div>
        </div>
        <div class="branch-children">
          ${visibleChildren.map(child => renderChildItem(child, branch.color)).join('')}
        </div>
      </article>`;
    });

    grid.innerHTML = html;
    if (!html.trim()) {
      noResults.style.display = 'block';
    }
  }

  function renderChildItem(child, color) {
    const tagDots = (child.tags || []).map(t =>
      `<span class="tag-dot" style="background:${PROJECT_COLORS[t] || '#a3a3a3'}" title="${PROJECT_LABELS[t] || t}"></span>`
    ).join('');

    return `<div class="child-item" data-child-id="${child.id}" role="button" tabindex="0">
      <span class="child-dot" style="background:${color}"></span>
      <span>${highlightMatch(child.label)}</span>
      <span class="child-tags">${tagDots}</span>
    </div>`;
  }

  // --- Filtering ---
  function getFilteredBranches() {
    const data = window.MINDMAP_DATA;
    if (!data || !data.branches) return [];
    return data.branches.filter(branch => {
      const children = getFilteredChildren(branch);
      return children.length > 0 || (!searchQuery && !activeFilter);
    });
  }

  function getFilteredChildren(branch) {
    if (!branch.children) return [];
    return branch.children.filter(child => {
      const matchesFilter = !activeFilter || (child.tags && child.tags.includes(activeFilter));
      const matchesSearch = !searchQuery || matchesText(child, searchQuery);
      return matchesFilter && matchesSearch;
    });
  }

  function matchesText(child, query) {
    const q = query.toLowerCase();
    if (child.label.toLowerCase().includes(q)) return true;
    if (child.detail) {
      if (child.detail.summary && child.detail.summary.toLowerCase().includes(q)) return true;
      if (child.detail.keyPoints) {
        for (const kp of child.detail.keyPoints) {
          if (kp.toLowerCase().includes(q)) return true;
        }
      }
      if (child.detail.antiPattern && child.detail.antiPattern.toLowerCase().includes(q)) return true;
    }
    return false;
  }

  function highlightMatch(text) {
    if (!searchQuery) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const q = escapeHtml(searchQuery);
    const regex = new RegExp(`(${escapeRegex(q)})`, 'gi');
    return escaped.replace(regex, '<mark style="background:rgba(255,107,0,0.18);color:inherit;border-radius:2px;padding:0 1px">$1</mark>');
  }

  // ==============================
  // View Switching
  // ==============================
  function switchView(view) {
    currentView = view;
    // Update button active state
    if (viewSwitcher) {
      viewSwitcher.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
      });
    }
    if (view === 'board') {
      grid.style.display = '';
      if (mindmapContainer) mindmapContainer.style.display = 'none';
      // Show hero & noResults as appropriate
      const hero = document.querySelector('.hero');
      if (hero) hero.style.display = '';
      renderBranches(); // re-render to restore noResults state
    } else {
      grid.style.display = 'none';
      if (mindmapContainer) mindmapContainer.style.display = '';
      const hero = document.querySelector('.hero');
      if (hero) hero.style.display = 'none';
      noResults.style.display = 'none';
      // Init & render mindmap
      if (window.Mindmap) {
        window.Mindmap.init('mindmapContainer');
        window.Mindmap.render();
        if (activeFilter) window.Mindmap.setFilter(activeFilter);
      }
    }
  }

  // ==============================
  // Detail Panel
  // ==============================
  function openDetail(childId) {
    const data = window.MINDMAP_DATA;
    if (!data) return;

    let found = null;
    let parentBranch = null;
    for (const branch of data.branches) {
      if (!branch.children) continue;
      for (const child of branch.children) {
        if (child.id === childId) {
          found = child;
          parentBranch = branch;
          break;
        }
      }
      if (found) break;
    }

    if (!found) return;

    const color = parentBranch.color;

    // Accent tag
    detailAccentTag.textContent = parentBranch.label;
    detailAccentTag.style.background = hexToRgba(color, 0.10);
    detailAccentTag.style.color = color;
    detailAccentTag.style.border = `1px solid ${hexToRgba(color, 0.25)}`;

    // Body
    let html = `<h2 class="detail-title">${escapeHtml(found.label)}</h2>`;

    if (found.detail) {
      const d = found.detail;

      if (d.summary) {
        html += `<p class="detail-summary">${escapeHtml(d.summary)}</p>`;
      }

      if (d.keyPoints && d.keyPoints.length) {
        html += `<div class="detail-section">
          <div class="detail-section-title">核心要点</div>
          <ul class="key-point-list">
            ${d.keyPoints.map(kp => `<li class="key-point-item">
              <span class="key-point-bullet" style="background:${color}"></span>
              <span>${escapeHtml(kp)}</span>
            </li>`).join('')}
          </ul>
        </div>`;
      }

      if (d.codeExample) {
        html += `<div class="detail-section">
          <div class="detail-section-title">代码示例</div>
          <div class="code-block"><code>${escapeHtml(d.codeExample)}</code></div>
        </div>`;
      }

      if (d.antiPattern) {
        html += `<div class="detail-section">
          <div class="detail-section-title">反模式</div>
          <div class="anti-pattern-box">
            <span class="anti-pattern-icon">⚠️</span>
            <span class="anti-pattern-text">${escapeHtml(d.antiPattern)}</span>
          </div>
        </div>`;
      }
    }

    // Source tags
    if (found.tags && found.tags.length) {
      html += `<div class="detail-section">
        <div class="detail-section-title">来源项目</div>
        <div class="source-tags">
          ${found.tags.map(t => `<span class="source-tag">
            <span class="tag-icon" style="background:${PROJECT_COLORS[t] || '#a3a3a3'}"></span>
            ${PROJECT_LABELS[t] || t}
          </span>`).join('')}
        </div>
      </div>`;
    }

    // Ask Copilot button
    html += `<button class="ask-copilot-btn" data-child-id="${found.id}">
      <span>🤖</span> 向 AI 助手提问
    </button>`;

    detailBody.innerHTML = html;
    detailOverlay.classList.add('open');
    detailPanel.classList.add('open');
    detailPanel.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function closeDetail() {
    detailOverlay.classList.remove('open');
    detailPanel.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ==============================
  // Stats
  // ==============================
  function updateStats() {
    const data = window.MINDMAP_DATA;
    if (!data) return;
    const topics = data.branches ? data.branches.length : 0;
    let insights = 0;
    const projectSet = new Set();
    if (data.branches) {
      data.branches.forEach(b => {
        if (b.children) {
          insights += b.children.length;
          b.children.forEach(c => {
            if (c.tags) c.tags.forEach(t => projectSet.add(t));
          });
        }
      });
    }
    document.getElementById('statTopics').textContent = topics;
    document.getElementById('statInsights').textContent = insights;
    document.getElementById('statProjects').textContent = projectSet.size || 4;
  }

  // ==============================
  // AI Copilot
  // ==============================
  function openCopilot() {
    if (copilotPanel) copilotPanel.classList.add('open');
    if (copilotFab) copilotFab.classList.add('hidden');
    if (copilotInput) copilotInput.focus();
  }

  function closeCopilot() {
    if (copilotPanel) copilotPanel.classList.remove('open');
    if (copilotFab) copilotFab.classList.remove('hidden');
  }

  function setNodeContext(childId) {
    const data = window.MINDMAP_DATA;
    if (!data) return;
    for (const branch of data.branches) {
      if (!branch.children) continue;
      for (const child of branch.children) {
        if (child.id === childId) {
          currentNodeContext = {
            label: child.label,
            summary: child.detail?.summary || '',
            keyPoints: child.detail?.keyPoints || [],
            codeExample: child.detail?.codeExample || '',
            antiPattern: child.detail?.antiPattern || '',
          };
          if (copilotContext) copilotContext.style.display = 'flex';
          if (copilotContextLabel) copilotContextLabel.textContent = child.label;
          return;
        }
      }
    }
  }

  function clearNodeContext() {
    currentNodeContext = null;
    if (copilotContext) copilotContext.style.display = 'none';
    if (copilotContextLabel) copilotContextLabel.textContent = '—';
  }

  async function sendMessage() {
    const text = copilotInput ? copilotInput.value.trim() : '';
    if (!text || isStreaming) return;

    // Clear welcome message
    if (copilotMessages) {
      const welcome = copilotMessages.querySelector('.copilot-welcome');
      if (welcome) welcome.remove();
    }

    // Add user bubble
    const userBubble = document.createElement('div');
    userBubble.className = 'msg-bubble user';
    userBubble.textContent = text;
    if (copilotMessages) copilotMessages.appendChild(userBubble);

    chatHistory.push({ role: 'user', content: text });
    if (copilotInput) {
      copilotInput.value = '';
      copilotInput.style.height = 'auto';
    }
    if (copilotMessages) copilotMessages.scrollTop = copilotMessages.scrollHeight;
    let userScrolledUp = false; // track if user scrolled up during streaming

    // Add AI bubble with typing indicator
    const aiBubble = document.createElement('div');
    aiBubble.className = 'msg-bubble ai';
    aiBubble.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    if (copilotMessages) {
      copilotMessages.appendChild(aiBubble);
      copilotMessages.scrollTop = copilotMessages.scrollHeight;
    }

    // Detect user scroll-up during streaming
    const onUserScroll = () => {
      if (!copilotMessages) return;
      const threshold = 60;
      const atBottom = copilotMessages.scrollHeight - copilotMessages.scrollTop - copilotMessages.clientHeight < threshold;
      userScrolledUp = !atBottom;
    };
    if (copilotMessages) copilotMessages.addEventListener('scroll', onUserScroll);

    isStreaming = true;
    if (copilotSend) copilotSend.disabled = true;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory,
          context: currentNodeContext,
        }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = '';
      aiBubble.innerHTML = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed === 'data: [DONE]') continue;
          if (trimmed.startsWith('data: ')) {
            try {
              const json = JSON.parse(trimmed.slice(6));
              if (json.error) {
                aiText += `\n[Error: ${json.error}]`;
              } else if (json.content) {
                aiText += json.content;
              }
              aiBubble.innerHTML = formatMarkdown(aiText);
              if (copilotMessages && !userScrolledUp) copilotMessages.scrollTop = copilotMessages.scrollHeight;
            } catch (e) {
              // skip malformed JSON chunks
            }
          }
        }
      }

      chatHistory.push({ role: 'assistant', content: aiText });
    } catch (err) {
      aiBubble.innerHTML = `<span style="color:#e11d48;">连接错误: ${escapeHtml(err.message)}</span>`;
    } finally {
      isStreaming = false;
      if (copilotSend) copilotSend.disabled = false;
      if (copilotMessages) copilotMessages.removeEventListener('scroll', onUserScroll);
    }
  }

  // Simple Markdown formatter (code blocks, inline code, bold, line breaks)
  function formatMarkdown(text) {
    let html = escapeHtml(text);

    // Fenced code blocks (```lang ... ```)
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, function(_, lang, code) {
      return '<pre><code' + (lang ? ' class="lang-' + lang + '"' : '') + '>' + code.trim() + '</code></pre>';
    });
    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Tables — detect lines with | separators
    html = html.replace(/((?:^|\n)\|.+\|(?:\n\|.+\|)+)/g, function(tableBlock) {
      const rows = tableBlock.trim().split('\n').filter(r => r.trim());
      if (rows.length < 2) return tableBlock;
      let table = '<table class="md-table">';
      rows.forEach((row, i) => {
        // Skip separator row (|---|---|)
        if (/^\|[\s\-:|]+\|$/.test(row.trim())) return;
        const cells = row.split('|').filter((_, ci, arr) => ci > 0 && ci < arr.length - 1);
        const tag = i === 0 ? 'th' : 'td';
        table += '<tr>' + cells.map(c => '<' + tag + '>' + c.trim() + '</' + tag + '>').join('') + '</tr>';
      });
      table += '</table>';
      return table;
    });

    // Headers (### h3, ## h2, # h1) — must be at start of line
    html = html.replace(/(^|<br>)######\s+(.+?)(<br>|$)/g, '$1<h6>$2</h6>$3');
    html = html.replace(/(^|<br>)#####\s+(.+?)(<br>|$)/g, '$1<h5>$2</h5>$3');
    html = html.replace(/(^|<br>)####\s+(.+?)(<br>|$)/g, '$1<h4>$2</h4>$3');
    html = html.replace(/(^|<br>)###\s+(.+?)(<br>|$)/g, '$1<h3>$2</h3>$3');
    html = html.replace(/(^|<br>)##\s+(.+?)(<br>|$)/g, '$1<h2>$2</h2>$3');
    html = html.replace(/(^|<br>)#\s+(.+?)(<br>|$)/g, '$1<h1>$2</h1>$3');

    // Horizontal rule
    html = html.replace(/(^|<br>)---(<br>|$)/g, '$1<hr>$2');

    // Bold & Italic
    html = html.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(?<![\w*])\*([^*]+)\*(?![\w*])/g, '<em>$1</em>');

    // Unordered lists (- item or * item) — process before line breaks
    // Gather consecutive list lines
    html = html.replace(/((?:^|\n)(?:[\-\*]\s+.+(?:\n|$))+)/g, function(block) {
      const items = block.trim().split('\n').filter(l => l.trim());
      return '<ul>' + items.map(item => '<li>' + item.replace(/^[\-\*]\s+/, '') + '</li>').join('') + '</ul>';
    });

    // Ordered lists (1. item)
    html = html.replace(/((?:^|\n)(?:\d+\.\s+.+(?:\n|$))+)/g, function(block) {
      const items = block.trim().split('\n').filter(l => l.trim());
      return '<ol>' + items.map(item => '<li>' + item.replace(/^\d+\.\s+/, '') + '</li>').join('') + '</ol>';
    });

    // Line breaks (after list/table processing)
    html = html.replace(/\n/g, '<br>');

    // Clean up double <br> around block elements
    html = html.replace(/<br>\s*(<\/?(?:h[1-6]|ul|ol|li|table|tr|th|td|pre|hr))/g, '$1');
    html = html.replace(/(<\/(?:h[1-6]|ul|ol|li|table|tr|th|td|pre|hr)>)\s*<br>/g, '$1');

    return html;
  }

  // ==============================
  // Events
  // ==============================
  function bindEvents() {
    // Search
    searchInput.addEventListener('input', function () {
      searchQuery = this.value.trim();
      renderBranches();
    });

    // Filter pills
    filterBar.addEventListener('click', function (e) {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      const project = pill.dataset.project;
      if (activeFilter === project) {
        activeFilter = null;
        pill.classList.remove('active');
      } else {
        activeFilter = project;
        filterBar.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      }
      renderBranches();

      // Sync mindmap filter
      if (window.Mindmap && currentView === 'mindmap') {
        if (activeFilter) {
          window.Mindmap.setFilter(activeFilter);
        } else {
          window.Mindmap.clearFilter();
        }
      }
    });

    // Child click (detail)
    grid.addEventListener('click', function (e) {
      const item = e.target.closest('.child-item');
      if (item) {
        openDetail(item.dataset.childId);
      }
    });

    grid.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        const item = e.target.closest('.child-item');
        if (item) openDetail(item.dataset.childId);
      }
    });

    // Close detail
    closePanel.addEventListener('click', closeDetail);
    detailOverlay.addEventListener('click', closeDetail);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDetail();
    });

    // Keyboard shortcut for search
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // --- View Switcher ---
    if (viewSwitcher) {
      viewSwitcher.addEventListener('click', function (e) {
        const btn = e.target.closest('.view-btn');
        if (btn && btn.dataset.view !== currentView) {
          switchView(btn.dataset.view);
        }
      });
    }

    // --- Mindmap node click → detail panel ---
    document.addEventListener('mindmap:nodeclick', function (e) {
      if (e.detail && e.detail.childId) {
        openDetail(e.detail.childId);
      }
    });

    // --- Ask Copilot button (inside detail panel) ---
    document.addEventListener('click', function (e) {
      const askBtn = e.target.closest('.ask-copilot-btn');
      if (askBtn) {
        const childId = askBtn.dataset.childId;
        setNodeContext(childId);
        openCopilot();
      }
    });

    // --- Copilot events ---
    if (copilotFab) copilotFab.addEventListener('click', openCopilot);
    if (copilotClose) copilotClose.addEventListener('click', closeCopilot);
    if (copilotContextClear) copilotContextClear.addEventListener('click', clearNodeContext);
    if (copilotSend) copilotSend.addEventListener('click', sendMessage);

    if (copilotInput) {
      copilotInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });
      // Auto-resize textarea
      copilotInput.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
      });
    }
  }

  // ==============================
  // Utils
  // ==============================
  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // --- Boot ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
