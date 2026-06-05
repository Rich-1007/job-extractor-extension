export class Sidebar {
  constructor(containerId, onTabChange) {
    this.container = document.getElementById(containerId);
    this.onTabChange = onTabChange;
    this.activeTab = 'raw-jobs';
  }

  render() {
    this.container.innerHTML = `
      <aside style="width: 260px; background-color: var(--bg-sidebar); border-right: 1px solid var(--border-color); display: flex; flex-direction: column; height: 100vh;">
        <div style="padding: 24px 20px; font-size: 13px; font-weight: 800; letter-spacing: 1.5px; color: var(--accent-blue); text-transform: uppercase; border-bottom: 1px solid var(--border-color);">
          Extractor Hub
        </div>
        <nav style="display: flex; flex-direction: column; gap: 6px; padding: 20px 12px;">
          <button class="nav-btn ${this.activeTab === 'raw-jobs' ? 'active' : ''}" data-tab="raw-jobs">Raw Jobs</button>
          <button class="nav-btn ${this.activeTab === 'job-tracker' ? 'active' : ''}" data-tab="job-tracker">Job Tracker</button>
          <button class="nav-btn ${this.activeTab === 'linkedin-spammers' ? 'active' : ''}" data-tab="linkedin-spammers">LinkedIn Spammers</button>
        </nav>
      </aside>
      <style>
        .nav-btn {
          display: flex; align-items: center; gap: 12px; padding: 12px 16px; color: var(--text-muted);
          font-size: 14px; font-weight: 600; background: none; border: none; border-radius: 6px;
          cursor: pointer; text-align: left; width: 100%; transition: all 0.2s;
        }
        .nav-btn:hover { color: var(--text-main); background-color: #161f33; }
        .nav-btn.active { color: white; background-color: var(--accent-blue-hover); }
      </style>
    `;

    this.container.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetTab = e.target.getAttribute('data-tab');
        this.activeTab = targetTab;
        this.render();
        this.onTabChange(targetTab);
      });
    });
  }
}