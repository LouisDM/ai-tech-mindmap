/* ===== AI Tech Mindmap — SVG Interactive Mindmap Component ===== */

(function () {
  'use strict';

  // ─── Constants ────────────────────────────────────────────────────
  const ZOOM_MIN = 0.3;
  const ZOOM_MAX = 3;
  const ZOOM_SENSITIVITY = 0.001;

  const CENTER_W = 200;
  const CENTER_H = 80;
  const BRANCH_W = 180;
  const BRANCH_H = 50;
  const CHILD_W = 160;
  const CHILD_H = 36;

  const X_CENTER_TO_BRANCH = 320;
  const X_BRANCH_TO_CHILD = 260;
  const Y_BRANCH_GAP = 120;
  const Y_CHILD_GAP = 50;

  const ANIM_STAGGER_MS = 50;

  const PROJECT_COLORS = {
    'ai-coding':           '#0ea5e9',
    'fast_build_app':      '#f59e0b',
    'ai_project_template': '#8b5cf6',
    'pixel-perfect':       '#ec4899'
  };

  // ─── State ────────────────────────────────────────────────────────
  let svg = null;
  let viewport = null;
  let linksGroup = null;
  let nodesGroup = null;
  let containerId = null;

  let transform = { x: 0, y: 0, scale: 1 };
  let isPanning = false;
  let panStart = { x: 0, y: 0 };

  let nodePositions = [];   // { id, cx, cy, w, h, type, branchColor, branchId, data }
  let linkData = [];        // { from, to, branchColor, branchId, childId }
  let collapsedBranches = new Set();

  let currentFilter = null;
  let currentSearchQuery = '';

  // ─── Utility helpers ──────────────────────────────────────────────
  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function svgNS(tag) {
    return document.createElementNS('http://www.w3.org/2000/svg', tag);
  }

  function truncateText(text, maxLen) {
    if (!text) return '';
    return text.length > maxLen ? text.slice(0, maxLen - 1) + '…' : text;
  }

  // ─── Layout calculation ───────────────────────────────────────────
  function computeLayout() {
    const data = window.MINDMAP_DATA;
    if (!data) return;

    nodePositions = [];
    linkData = [];

    const cx = 0;
    const cy = 0;

    // Center node
    nodePositions.push({
      id: data.center.id,
      cx: cx,
      cy: cy,
      w: CENTER_W,
      h: CENTER_H,
      type: 'center',
      branchColor: '#ff6b00',
      branchId: null,
      data: data.center
    });

    const branches = data.branches || [];
    // Left side: indices 0,1,2  — Right side: indices 3,4,5,6
    const leftBranches = branches.slice(0, 3);
    const rightBranches = branches.slice(3, 7);

    layoutSide(leftBranches, cx, cy, -1);
    layoutSide(rightBranches, cx, cy, 1);
  }

  function layoutSide(branches, cx, cy, dir) {
    const count = branches.length;
    // Center vertically around cy
    const totalHeight = (count - 1) * Y_BRANCH_GAP;
    const startY = cy - totalHeight / 2;

    branches.forEach(function (branch, i) {
      const bx = cx + dir * X_CENTER_TO_BRANCH;
      const by = startY + i * Y_BRANCH_GAP;

      nodePositions.push({
        id: branch.id,
        cx: bx,
        cy: by,
        w: BRANCH_W,
        h: BRANCH_H,
        type: 'branch',
        branchColor: branch.color,
        branchId: branch.id,
        data: branch,
        dir: dir,
        collapsed: collapsedBranches.has(branch.id)
      });

      // Link: center -> branch
      linkData.push({
        from: { x: cx + dir * (CENTER_W / 2), y: cy },
        to: { x: bx - dir * (BRANCH_W / 2), y: by },
        branchColor: branch.color,
        branchId: branch.id,
        childId: null
      });

      // Children
      if (!collapsedBranches.has(branch.id) && branch.children && branch.children.length > 0) {
        const childCount = branch.children.length;
        const childTotalHeight = (childCount - 1) * Y_CHILD_GAP;
        const childStartY = by - childTotalHeight / 2;

        branch.children.forEach(function (child, j) {
          const childX = bx + dir * X_BRANCH_TO_CHILD;
          const childY = childStartY + j * Y_CHILD_GAP;

          nodePositions.push({
            id: child.id,
            cx: childX,
            cy: childY,
            w: CHILD_W,
            h: CHILD_H,
            type: 'child',
            branchColor: branch.color,
            branchId: branch.id,
            data: child,
            dir: dir
          });

          // Link: branch -> child
          linkData.push({
            from: { x: bx + dir * (BRANCH_W / 2), y: by },
            to: { x: childX - dir * (CHILD_W / 2), y: childY },
            branchColor: branch.color,
            branchId: branch.id,
            childId: child.id
          });
        });
      }
    });
  }

  // ─── SVG Drawing ──────────────────────────────────────────────────
  function createSVG() {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    svg = svgNS('svg');
    svg.setAttribute('class', 'mm-svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.display = 'block';

    viewport = svgNS('g');
    viewport.setAttribute('class', 'mindmap-viewport');

    linksGroup = svgNS('g');
    linksGroup.setAttribute('class', 'links');

    nodesGroup = svgNS('g');
    nodesGroup.setAttribute('class', 'nodes');

    viewport.appendChild(linksGroup);
    viewport.appendChild(nodesGroup);
    svg.appendChild(viewport);
    container.appendChild(svg);

    // Initial centering
    var rect = container.getBoundingClientRect();
    transform.x = rect.width / 2;
    transform.y = rect.height / 2;
    transform.scale = 1;
    applyTransform();

    bindPanZoom();
  }

  function applyTransform() {
    viewport.setAttribute('transform',
      'translate(' + transform.x + ',' + transform.y + ') scale(' + transform.scale + ')'
    );
  }

  // ─── Drawing Links ────────────────────────────────────────────────
  function drawLinks() {
    linksGroup.innerHTML = '';

    var animIndex = 0;

    linkData.forEach(function (link) {
      var x1 = link.from.x;
      var y1 = link.from.y;
      var x2 = link.to.x;
      var y2 = link.to.y;

      // Cubic bezier with 50% control point offset
      var dx = Math.abs(x2 - x1) * 0.5;
      var cpx1 = x1 + (x2 > x1 ? dx : -dx);
      var cpy1 = y1;
      var cpx2 = x2 - (x2 > x1 ? dx : -dx);
      var cpy2 = y2;

      var path = svgNS('path');
      path.setAttribute('d',
        'M' + x1 + ',' + y1 +
        ' C' + cpx1 + ',' + cpy1 +
        ' ' + cpx2 + ',' + cpy2 +
        ' ' + x2 + ',' + y2
      );
      path.setAttribute('class', 'mm-link');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', link.branchColor);
      path.setAttribute('stroke-width', '2');
      path.setAttribute('opacity', '0');
      if (link.branchId) path.setAttribute('data-branch-id', link.branchId);
      if (link.childId) path.setAttribute('data-child-id', link.childId);

      linksGroup.appendChild(path);

      // Determine animation layer: center->branch = layer 1, branch->child = layer 2
      var layer = link.childId ? 2 : 1;
      scheduleAppear(path, layer, animIndex);
      animIndex++;
    });
  }

  // ─── Drawing Nodes ────────────────────────────────────────────────
  function drawNodes() {
    nodesGroup.innerHTML = '';

    var animIndex = 0;

    nodePositions.forEach(function (node) {
      var g = svgNS('g');
      g.setAttribute('class', 'mm-node mm-node--' + node.type);
      g.setAttribute('data-node-id', node.id);
      if (node.branchId) g.setAttribute('data-branch-id', node.branchId);
      g.setAttribute('opacity', '0');

      if (node.type === 'center') {
        drawCenterNode(g, node);
        scheduleAppear(g, 0, 0);
      } else if (node.type === 'branch') {
        drawBranchNode(g, node);
        scheduleAppear(g, 1, animIndex);
        animIndex++;
      } else if (node.type === 'child') {
        drawChildNode(g, node);
        scheduleAppear(g, 2, animIndex);
        animIndex++;
      }

      nodesGroup.appendChild(g);
    });
  }

  function drawCenterNode(g, node) {
    var x = node.cx - node.w / 2;
    var y = node.cy - node.h / 2;

    var rect = svgNS('rect');
    rect.setAttribute('x', x);
    rect.setAttribute('y', y);
    rect.setAttribute('width', node.w);
    rect.setAttribute('height', node.h);
    rect.setAttribute('rx', '16');
    rect.setAttribute('ry', '16');
    rect.setAttribute('class', 'mm-center-rect');
    rect.setAttribute('fill', '#ff6b00');
    g.appendChild(rect);

    // Text via foreignObject
    var fo = svgNS('foreignObject');
    fo.setAttribute('x', x);
    fo.setAttribute('y', y);
    fo.setAttribute('width', node.w);
    fo.setAttribute('height', node.h);

    var div = document.createElement('div');
    div.setAttribute('class', 'mm-center-text');
    div.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    div.innerHTML =
      '<div class="mm-center-label">' + escapeHtml(node.data.label) + '</div>' +
      '<div class="mm-center-subtitle">' + escapeHtml(node.data.subtitle || '') + '</div>';

    fo.appendChild(div);
    g.appendChild(fo);
  }

  function drawBranchNode(g, node) {
    var x = node.cx - node.w / 2;
    var y = node.cy - node.h / 2;

    var rect = svgNS('rect');
    rect.setAttribute('x', x);
    rect.setAttribute('y', y);
    rect.setAttribute('width', node.w);
    rect.setAttribute('height', node.h);
    rect.setAttribute('rx', '12');
    rect.setAttribute('ry', '12');
    rect.setAttribute('class', 'mm-branch-rect');
    rect.setAttribute('fill', hexToRgba(node.branchColor, 0.1));
    rect.setAttribute('stroke', node.branchColor);
    rect.setAttribute('stroke-width', '1.5');
    g.appendChild(rect);

    // Text via foreignObject
    var fo = svgNS('foreignObject');
    fo.setAttribute('x', x);
    fo.setAttribute('y', y);
    fo.setAttribute('width', node.w);
    fo.setAttribute('height', node.h);

    var isCollapsed = collapsedBranches.has(node.id);
    var toggleIcon = isCollapsed ? '▶' : '▼';
    var childCount = (node.data.children && node.data.children.length) || 0;

    var div = document.createElement('div');
    div.setAttribute('class', 'mm-branch-text');
    div.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    div.innerHTML =
      '<span class="mm-branch-icon">' + (node.data.icon || '') + '</span>' +
      '<span class="mm-branch-label" style="color:' + node.branchColor + ';">' +
        escapeHtml(node.data.label) +
      '</span>' +
      (childCount > 0
        ? '<span class="mm-branch-toggle" style="color:' + node.branchColor + ';">' + toggleIcon + '</span>'
        : ''
      );

    fo.appendChild(div);
    g.appendChild(fo);

    // Clickable overlay for toggle
    g.style.cursor = 'pointer';
    g.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleBranch(node.id);
    });
  }

  function drawChildNode(g, node) {
    var x = node.cx - node.w / 2;
    var y = node.cy - node.h / 2;

    var rect = svgNS('rect');
    rect.setAttribute('x', x);
    rect.setAttribute('y', y);
    rect.setAttribute('width', node.w);
    rect.setAttribute('height', node.h);
    rect.setAttribute('rx', '8');
    rect.setAttribute('ry', '8');
    rect.setAttribute('class', 'mm-child-rect');
    rect.setAttribute('fill', '#ffffff');
    rect.setAttribute('stroke', hexToRgba(node.branchColor, 0.3));
    rect.setAttribute('stroke-width', '1');
    g.appendChild(rect);

    // Text via foreignObject
    var fo = svgNS('foreignObject');
    fo.setAttribute('x', x);
    fo.setAttribute('y', y);
    fo.setAttribute('width', node.w);
    fo.setAttribute('height', node.h);

    var labelText = truncateText(node.data.label, 22);

    // Build tag dots
    var tagDotsHtml = '';
    if (node.data.tags && node.data.tags.length > 0) {
      tagDotsHtml = '<span class="mm-child-tags">';
      node.data.tags.forEach(function (t) {
        var c = PROJECT_COLORS[t] || '#a3a3a3';
        tagDotsHtml += '<span class="mm-tag-dot" style="background:' + c + ';"></span>';
      });
      tagDotsHtml += '</span>';
    }

    var div = document.createElement('div');
    div.setAttribute('class', 'mm-child-text');
    div.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    div.innerHTML =
      '<span class="mm-child-label">' + escapeHtml(labelText) + '</span>' +
      tagDotsHtml;

    fo.appendChild(div);
    g.appendChild(fo);

    g.setAttribute('data-child-id', node.data.id);
    g.style.cursor = 'pointer';
    g.addEventListener('click', function (e) {
      e.stopPropagation();
      // Dispatch custom event
      var event = new CustomEvent('mindmap:nodeclick', {
        bubbles: true,
        detail: { childId: node.data.id }
      });
      svg.dispatchEvent(event);
    });
  }

  // ─── Animation ────────────────────────────────────────────────────
  function scheduleAppear(el, layer, index) {
    var delay = layer * 150 + index * ANIM_STAGGER_MS;
    setTimeout(function () {
      el.setAttribute('opacity', '1');
      el.classList.add('mm-appear');
    }, delay);
  }

  // ─── Branch toggle ────────────────────────────────────────────────
  function toggleBranch(branchId) {
    if (collapsedBranches.has(branchId)) {
      collapsedBranches.delete(branchId);
    } else {
      collapsedBranches.add(branchId);
    }
    render();
  }

  // ─── Pan & Zoom ───────────────────────────────────────────────────
  function bindPanZoom() {
    // Wheel zoom
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var delta = -e.deltaY * ZOOM_SENSITIVITY;
      var newScale = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, transform.scale + delta * transform.scale));

      // Zoom toward cursor
      var rect = svg.getBoundingClientRect();
      var mouseX = e.clientX - rect.left;
      var mouseY = e.clientY - rect.top;

      var ratio = newScale / transform.scale;
      transform.x = mouseX - (mouseX - transform.x) * ratio;
      transform.y = mouseY - (mouseY - transform.y) * ratio;
      transform.scale = newScale;

      applyTransform();
    }, { passive: false });

    // Pan
    svg.addEventListener('mousedown', function (e) {
      // Only start pan on direct SVG or viewport background clicks
      if (e.button !== 0) return;
      isPanning = true;
      panStart.x = e.clientX - transform.x;
      panStart.y = e.clientY - transform.y;
      svg.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', function (e) {
      if (!isPanning) return;
      transform.x = e.clientX - panStart.x;
      transform.y = e.clientY - panStart.y;
      applyTransform();
    });

    window.addEventListener('mouseup', function () {
      if (isPanning) {
        isPanning = false;
        if (svg) svg.style.cursor = 'grab';
      }
    });

    // Touch support for mobile
    var touchStartDist = 0;
    var touchStartScale = 1;
    var touchStart = { x: 0, y: 0 };

    svg.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) {
        isPanning = true;
        touchStart.x = e.touches[0].clientX - transform.x;
        touchStart.y = e.touches[0].clientY - transform.y;
      } else if (e.touches.length === 2) {
        isPanning = false;
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        touchStartDist = Math.sqrt(dx * dx + dy * dy);
        touchStartScale = transform.scale;
      }
    }, { passive: true });

    svg.addEventListener('touchmove', function (e) {
      e.preventDefault();
      if (e.touches.length === 1 && isPanning) {
        transform.x = e.touches[0].clientX - touchStart.x;
        transform.y = e.touches[0].clientY - touchStart.y;
        applyTransform();
      } else if (e.touches.length === 2) {
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var newScale = touchStartScale * (dist / touchStartDist);
        transform.scale = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, newScale));
        applyTransform();
      }
    }, { passive: false });

    svg.addEventListener('touchend', function () {
      isPanning = false;
    });

    svg.style.cursor = 'grab';
  }

  // ─── Filter ───────────────────────────────────────────────────────
  function applyFilter() {
    if (!svg) return;

    var childNodes = nodesGroup.querySelectorAll('.mm-node--child');
    var childLinks = linksGroup.querySelectorAll('.mm-link[data-child-id]');

    if (!currentFilter) {
      // Restore all
      childNodes.forEach(function (n) {
        n.style.opacity = '';
        n.classList.remove('mm-dimmed');
      });
      childLinks.forEach(function (l) {
        l.style.opacity = '';
      });
      return;
    }

    // Find matching child IDs
    var data = window.MINDMAP_DATA;
    var matchingIds = new Set();
    if (data && data.branches) {
      data.branches.forEach(function (branch) {
        if (branch.children) {
          branch.children.forEach(function (child) {
            if (child.tags && child.tags.includes(currentFilter)) {
              matchingIds.add(child.id);
            }
          });
        }
      });
    }

    childNodes.forEach(function (n) {
      var childId = n.getAttribute('data-child-id');
      if (matchingIds.has(childId)) {
        n.style.opacity = '1';
        n.classList.remove('mm-dimmed');
      } else {
        n.style.opacity = '0.15';
        n.classList.add('mm-dimmed');
      }
    });

    childLinks.forEach(function (l) {
      var childId = l.getAttribute('data-child-id');
      if (matchingIds.has(childId)) {
        l.style.opacity = '';
      } else {
        l.style.opacity = '0.15';
      }
    });
  }

  // ─── Search ───────────────────────────────────────────────────────
  function applySearch() {
    if (!svg) return;

    var allNodes = nodesGroup.querySelectorAll('.mm-node');
    var allLinks = linksGroup.querySelectorAll('.mm-link');

    if (!currentSearchQuery) {
      allNodes.forEach(function (n) {
        n.classList.remove('mm-search-match', 'mm-search-dim');
      });
      allLinks.forEach(function (l) {
        l.classList.remove('mm-search-dim');
      });
      return;
    }

    var query = currentSearchQuery.toLowerCase();
    var data = window.MINDMAP_DATA;
    var matchingNodeIds = new Set();

    // Always include center
    if (data) matchingNodeIds.add(data.center.id);

    if (data && data.branches) {
      data.branches.forEach(function (branch) {
        var branchMatch = branch.label.toLowerCase().includes(query);
        if (branchMatch) matchingNodeIds.add(branch.id);

        if (branch.children) {
          branch.children.forEach(function (child) {
            var childMatch = child.label.toLowerCase().includes(query);
            if (child.detail) {
              if (child.detail.summary && child.detail.summary.toLowerCase().includes(query)) childMatch = true;
              if (child.detail.keyPoints) {
                child.detail.keyPoints.forEach(function (kp) {
                  if (kp.toLowerCase().includes(query)) childMatch = true;
                });
              }
            }
            if (childMatch) {
              matchingNodeIds.add(child.id);
              matchingNodeIds.add(branch.id); // Also highlight parent branch
            }
          });
        }
      });
    }

    allNodes.forEach(function (n) {
      var nodeId = n.getAttribute('data-node-id');
      if (matchingNodeIds.has(nodeId)) {
        n.classList.add('mm-search-match');
        n.classList.remove('mm-search-dim');
      } else {
        n.classList.remove('mm-search-match');
        n.classList.add('mm-search-dim');
      }
    });

    // Dim non-matching links
    allLinks.forEach(function (l) {
      var childId = l.getAttribute('data-child-id');
      var branchId = l.getAttribute('data-branch-id');
      if (childId && matchingNodeIds.has(childId)) {
        l.classList.remove('mm-search-dim');
      } else if (!childId && branchId && matchingNodeIds.has(branchId)) {
        l.classList.remove('mm-search-dim');
      } else {
        l.classList.add('mm-search-dim');
      }
    });
  }

  // ─── Render ───────────────────────────────────────────────────────
  function render() {
    if (!svg) return;
    computeLayout();
    drawLinks();
    drawNodes();
    // Re-apply active filter/search after redraw
    applyFilter();
    applySearch();
  }

  // ─── Public API ───────────────────────────────────────────────────
  window.Mindmap = {
    init: function (id) {
      containerId = id;
      createSVG();
      computeLayout();
      drawLinks();
      drawNodes();
    },

    render: function () {
      render();
    },

    setFilter: function (projectId) {
      currentFilter = projectId;
      applyFilter();
    },

    clearFilter: function () {
      currentFilter = null;
      applyFilter();
    },

    setSearchQuery: function (query) {
      currentSearchQuery = query || '';
      applySearch();
    },

    destroy: function () {
      if (svg) {
        svg.parentNode.removeChild(svg);
        svg = null;
        viewport = null;
        linksGroup = null;
        nodesGroup = null;
      }
      nodePositions = [];
      linkData = [];
      collapsedBranches.clear();
      currentFilter = null;
      currentSearchQuery = '';
      transform = { x: 0, y: 0, scale: 1 };
      isPanning = false;
    }
  };
})();
