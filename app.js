// Multifect mock — sidebar navigation between pages.
// Static mock; clicking a sidebar item swaps the visible <section.page>.

(function () {
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  const pages = document.querySelectorAll('.page[data-page]');

  function show(pageId) {
    pages.forEach(p => p.classList.toggle('active', p.dataset.page === pageId));
    navItems.forEach(n => n.classList.toggle('active', n.dataset.page === pageId));
    // remember
    try { localStorage.setItem('multifect:page', pageId); } catch (e) {}
    // scroll to top of main on switch
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      show(item.dataset.page);
    });
  });

  // initial: restore last or default to 'dashboard'
  let initial = 'dashboard';
  try {
    const saved = localStorage.getItem('multifect:page');
    if (saved && document.querySelector(`.page[data-page="${saved}"]`)) initial = saved;
  } catch (e) {}
  show(initial);

  // tiny enhancement: clicking an issue row navigates to issue detail
  document.querySelectorAll('.data-table tbody tr').forEach(row => {
    row.addEventListener('click', () => show('issue-detail'));
  });

  // mini-issues click → issue detail
  document.querySelectorAll('.mini-issue').forEach(el => {
    el.addEventListener('click', () => show('issue-detail'));
  });

  // workflow card click → detail (read-only). only "Edit" button goes to builder.
  document.querySelectorAll('.wf-card:not(.wf-empty)').forEach(el => {
    el.addEventListener('click', () => show('workflow-detail'));
  });
  document.querySelectorAll('.wf-empty').forEach(el => {
    el.addEventListener('click', () => show('builder'));
  });

  // any element with [data-page] inside a page (crumb, button etc) → navigate
  document.querySelectorAll('.page [data-page]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      show(el.dataset.page);
    });
  });

  // agent card actions: explicit Edit + Chat buttons
  document.querySelectorAll('.ac-actions [data-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (btn.disabled) return;
      const action = btn.dataset.action;
      if (action === 'edit') show('agent-detail');
      else if (action === 'chat') { hideChatReadonlyBanner(); show('agent-chat'); }
    });
  });
  // empty card: hire flow → edit/create form
  document.querySelectorAll('.agent-empty').forEach(el => {
    el.addEventListener('click', () => show('agent-detail'));
  });

  // "+ New Issue" buttons → modal page
  document.querySelectorAll('.btn-primary').forEach(btn => {
    if (btn.textContent.trim().startsWith('+ New Issue')) {
      btn.addEventListener('click', () => show('new-issue'));
    }
    if (btn.textContent.trim().startsWith('+ New Workflow')) {
      btn.addEventListener('click', () => show('builder'));
    }
    if (btn.textContent.trim().startsWith('+ New Agent')) {
      btn.addEventListener('click', () => show('agent-detail'));
    }
  });

  // close buttons: behavior depends on container
  document.querySelectorAll('.np-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = btn.closest('.node-panel');
      if (panel) {
        // builder node panel: hide, show reopen handle
        panel.classList.add('hidden');
        const reopen = document.querySelector('.np-reopen');
        if (reopen) reopen.classList.add('show');
        return;
      }
      const modal = btn.closest('.modal');
      if (modal) { show('issues'); return; }
    });
  });

  // reopen builder node panel
  const reopenBtn = document.querySelector('.np-reopen');
  if (reopenBtn) {
    reopenBtn.addEventListener('click', () => {
      const panel = document.querySelector('.node-panel');
      if (panel) panel.classList.remove('hidden');
      reopenBtn.classList.remove('show');
    });
  }
  // clicking any node in the builder canvas reopens the panel (mock — selects that node)
  document.querySelectorAll('.canvas-svg .cn').forEach(node => {
    node.addEventListener('click', () => {
      const panel = document.querySelector('.node-panel');
      if (panel) panel.classList.remove('hidden');
      const reopen = document.querySelector('.np-reopen');
      if (reopen) reopen.classList.remove('show');
    });
  });

  // new-issue modal: step navigation
  function goStep(n) {
    document.querySelectorAll('.modal-step').forEach(m => {
      m.classList.toggle('modal-step-hidden', m.dataset.step !== String(n));
    });
  }
  document.querySelectorAll('[data-go-step]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      goStep(btn.dataset.goStep);
      window.scrollTo({ top: 0 });
    });
  });
  // when we navigate INTO new-issue page, always start at step 1
  navItems.forEach(item => {
    if (item.dataset.page === 'new-issue') {
      item.addEventListener('click', () => goStep(1));
    }
  });

  // template card selection on step 1
  document.querySelectorAll('.tpl-rich').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.tpl-rich').forEach(c => {
        c.classList.remove('on');
        const chk = c.querySelector('.tpl-check');
        if (chk) chk.remove();
      });
      card.classList.add('on');
      const foot = card.querySelector('.tpl-foot');
      if (foot && !foot.querySelector('.tpl-check')) {
        const span = document.createElement('span');
        span.className = 'tpl-check';
        span.textContent = '✓ selected';
        foot.appendChild(span);
      }
    });
  });

  // segmented control toggles (pure visual)
  document.querySelectorAll('.seg').forEach(seg => {
    seg.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') return;
      seg.querySelectorAll('button').forEach(b => b.classList.remove('on'));
      e.target.classList.add('on');
    });
  });

  // ===== Role state =====
  const ROLE_KEY = 'multifect:role';
  function applyRole(role) {
    document.body.classList.remove('role-admin', 'role-employee');
    document.body.classList.add('role-' + role);
    // sync all role-select dropdowns
    document.querySelectorAll('.rs-select').forEach(sel => { sel.value = role; });
    // sync sidebar user-tag display
    const tag = document.querySelector('.user-tag');
    if (tag) {
      if (role === 'admin') {
        tag.innerHTML = '<div class="avatar avatar-sm" style="background:#1a1a17;color:#f5f1e8">M</div>'
          + '<div><div class="user-name">Mira Hadley</div><div class="user-role">Workspace Admin</div></div>';
      } else {
        tag.innerHTML = '<div class="avatar avatar-sm" style="background:#c23b22;color:#f5f1e8">J</div>'
          + '<div><div class="user-name">James R.</div><div class="user-role">Engineering</div></div>';
      }
    }
    try { localStorage.setItem(ROLE_KEY, role); } catch (e) {}
  }
  let initialRole = 'admin';
  try {
    const saved = localStorage.getItem(ROLE_KEY);
    if (saved === 'admin' || saved === 'employee') initialRole = saved;
  } catch (e) {}
  applyRole(initialRole);
  document.addEventListener('change', (e) => {
    if (e.target && e.target.classList.contains('rs-select')) {
      applyRole(e.target.value);
    }
  });

  // ===== Settings page interactions =====
  document.querySelectorAll('.doc-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.doc-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.doc-view').forEach(v => v.classList.remove('active'));
      const target = document.querySelector('.doc-view[data-doc-view="' + item.dataset.doc + '"]');
      if (target) target.classList.add('active');
      const hist = document.getElementById('doc-history');
      if (hist) hist.hidden = true;
    });
  });
  document.addEventListener('click', (e) => {
    const action = e.target.dataset && e.target.dataset.docAction;
    if (!action) return;
    const settingsPage = document.querySelector('.page[data-page="settings"]');
    if (!settingsPage || !settingsPage.classList.contains('active')) return;
    if (action === 'history') {
      const hist = document.getElementById('doc-history');
      if (hist) hist.hidden = !hist.hidden;
    } else if (action === 'approve') {
      const view = e.target.closest('.doc-view');
      if (view) {
        const banner = view.querySelector('.doc-banner');
        if (banner) banner.remove();
        const version = view.querySelector('.doc-version');
        if (version) version.textContent = version.textContent.replace(' (proposed)', ' (live)');
        const span = document.createElement('span');
        span.className = 'pill pill-ok';
        span.textContent = '● Approved · live';
        e.target.replaceWith(span);
      }
      const docKey = view && view.dataset.docView;
      const railItem = docKey ? document.querySelector('.doc-item[data-doc="' + docKey + '"] .pill') : null;
      if (railItem) { railItem.className = 'pill pill-ok'; railItem.textContent = '● live'; }
    } else if (action === 'edit') {
      const view = e.target.closest('.doc-view');
      const body = view && view.querySelector('.doc-body pre');
      if (!body) return;
      const ta = document.createElement('textarea');
      ta.className = 'doc-editor';
      ta.value = body.textContent;
      body.replaceWith(ta);
      e.target.textContent = 'Submit for sign-off';
      e.target.dataset.docAction = 'submit';
    } else if (action === 'submit') {
      const view = e.target.closest('.doc-view');
      const ta = view && view.querySelector('.doc-editor');
      if (ta) {
        const pre = document.createElement('pre');
        pre.textContent = ta.value;
        ta.replaceWith(pre);
      }
      if (!view) return;
      if (!view.querySelector('.doc-banner')) {
        const b = document.createElement('div');
        b.className = 'doc-banner doc-banner-warn';
        b.innerHTML = '⚠ <b>Pending sign-off.</b> Submitted just now.';
        view.insertBefore(b, view.firstChild);
      }
      e.target.textContent = 'Edit';
      e.target.dataset.docAction = 'edit';
    }
  });
  const histClose = document.getElementById('doc-history-close');
  if (histClose) histClose.addEventListener('click', () => {
    const h = document.getElementById('doc-history');
    if (h) h.hidden = true;
  });

  // ===== Read-only twin chat banner =====
  function hideChatReadonlyBanner() {
    const b = document.getElementById('chat-readonly-banner');
    if (b) b.style.display = 'none';
  }
  function showChatReadonlyBanner(personName) {
    const b = document.getElementById('chat-readonly-banner');
    if (b) b.style.display = '';
    const n = document.getElementById('chat-readonly-name');
    if (n) n.textContent = personName;
  }

  // People page twin chat buttons
  document.querySelectorAll('.pc-actions .btn-accent[data-page="agent-chat"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Extract name: button text is "Chat with [Name] AI" → grab [Name]
      const match = btn.textContent.trim().match(/^Chat with (.+?) AI$/);
      if (match) showChatReadonlyBanner(match[1]);
      else hideChatReadonlyBanner();
      show('agent-chat');
    });
  });

  // ===== My AI tabs =====
  document.querySelectorAll('.myai-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabs = tab.parentElement;
      tabs.querySelectorAll('.myai-tab').forEach(t => t.classList.remove('on'));
      tab.classList.add('on');
      const root = tab.closest('.myai-side');
      root.querySelectorAll('.myai-panel').forEach(p => p.classList.remove('active'));
      const panel = root.querySelector('.myai-panel[data-myai-panel="' + tab.dataset.myaiTab + '"]');
      if (panel) panel.classList.add('active');
    });
  });
  // Filter chip toggle (Issues page)
  document.querySelectorAll('.filter-row .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const row = chip.closest('.filter-row');
      row.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
    });
  });
})();
