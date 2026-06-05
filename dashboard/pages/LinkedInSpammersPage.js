export class LinkedInSpammersPage {
  constructor() {
    this.container = null;
    this.storageListener = null;
  }

  render(container) {
    this.container = container;

    // Injects component-scoped CSS styles for the SaaS sticky table layout
    this.container.innerHTML = `
      <style>
        .spam-wrapper { display: flex; flex-direction: column; gap: 24px; }
        
        /* Contextual Top Action Navbar */
        .spam-navbar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 12px;
          background-color: var(--bg-sidebar);
          border: 1px solid var(--border-color);
          padding: 16px 24px;
          border-radius: 8px;
        }
        
        /* Action Button */
        .spam-btn {
          padding: 8px 14px;
          font-size: 13px;
          font-weight: 700;
          border-radius: 5px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s ease;
        }
        .spam-btn-sec { background-color: #1a2333; color: #cbd5e1; border: 1px solid var(--border-color) !important; }
        .spam-btn-sec:hover { background-color: #24324a; color: white; }

        .spam-info-banner {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--accent-danger);
          background: #241616;
          padding: 12px 18px;
          border-radius: 6px;
          border: 1px solid #4a1d1d;
        }

        /* High-Contrast SaaS Sticky Header Table */
        .spam-table-wrapper {
          background: var(--bg-sidebar);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
          max-height: calc(100vh - 220px);
          overflow-y: auto;
        }
        .spam-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
        .spam-table th {
          background-color: #0f1626;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: var(--text-muted);
          padding: 16px 20px;
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 5;
        }
        .spam-table td { padding: 16px 20px; font-size: 13.5px; color: #cbd5e1; border-bottom: 1px solid var(--border-color); }
        .spam-table tr:last-child td { border-bottom: none; }
        .spam-table tr:hover td { background-color: #162035; color: white; }
        
        .spam-empty-row { text-align: center; color: var(--text-muted); padding: 32px !important; }
      </style>

      <div class="spam-wrapper">
        <div class="spam-navbar">
          <button class="spam-btn spam-btn-sec" id="clearSpamHistoryBtn">🗑 Clear Repeat History</button>
        </div>
        
        <div class="spam-info-banner">
          ⚠️ Monitoring Index: Profiles appearing more than 2 times within a sliding 4-day frame are flagged and automatically hidden from exports.
        </div>

        <div class="spam-table-wrapper">
          <table class="spam-table">
            <thead>
              <tr>
                <th style="width: 60px;">#</th>
                <th>Name</th>
                <th>Times Seen</th>
                <th>First Seen</th>
                <th>Last Seen</th>
              </tr>
            </thead>
            <tbody id="spamTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    this.bindEvents();
    this.loadAndRenderSpamData();
    this.setupStorageSynchronization();
  }

  bindEvents() {
    this.container.querySelector('#clearSpamHistoryBtn').addEventListener('click', () => {
      window.showConfirmModal("Wipe all logged poster frequency tracking data? This resets index counters.", () => {
        chrome.storage.local.set({ posterHistory: [] }, () => {
          window.showToast("Repeat history logs dropped successfully.", "success");
        });
      });
    });
  }

  setupStorageSynchronization() {
    // Live UI updates without requiring page refreshes
    if (this.storageListener) {
      chrome.storage.onChanged.removeListener(this.storageListener);
    }
    this.storageListener = (changes, areaName) => {
      if (areaName === 'local' && changes.posterHistory) {
        this.loadAndRenderSpamData();
      }
    };
    chrome.storage.onChanged.addListener(this.storageListener);
  }

  loadAndRenderSpamData() {
    const tbody = this.container.querySelector('#spamTableBody');
    if (!tbody) return;

    chrome.storage.local.get({ posterHistory: [] }, (res) => {
      const history = res.posterHistory || [];
      const frequencyMap = {};
      const fourDaysAgo = Date.now() - (4 * 24 * 60 * 60 * 1000);

      // Map, aggregate and isolate data entries within the 4-day sliding index lookup window
      history.forEach(entry => {
        if (entry.timestamp < fourDaysAgo) return; // Discard elements outside lookback window

        if (!frequencyMap[entry.name]) {
          frequencyMap[entry.name] = {
            name: entry.name,
            count: 0,
            firstSeen: entry.timestamp,
            lastSeen: entry.timestamp
          };
        }
        frequencyMap[entry.name].count++;
        if (entry.timestamp < frequencyMap[entry.name].firstSeen) frequencyMap[entry.name].firstSeen = entry.timestamp;
        if (entry.timestamp > frequencyMap[entry.name].lastSeen) frequencyMap[entry.name].lastSeen = entry.timestamp;
      });

      // Filter: Show only active repeat posters (seen more than 2 times) and sort by count descending
      const sortedSpammers = Object.values(frequencyMap)
        .filter(p => p.count > 2)
        .sort((a, b) => b.count - a.count)
        .slice(0, 15); // Show only top 15 repeat posters

      tbody.innerHTML = '';
      
      if (sortedSpammers.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" class="spam-empty-row">
              No repeat posters detected within the 4-day lookback index window tracking layer.
            </td>
          </tr>
        `;
        return;
      }

      sortedSpammers.forEach((poster, idx) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${idx + 1}</td>
          <td style="font-weight: 700; color: white;">👤 ${poster.name}</td>
          <td style="color: var(--accent-danger); font-weight: 800;">${poster.count} Times</td>
          <td style="color: var(--text-muted);">${this.formatRelativeTime(poster.firstSeen)}</td>
          <td style="color: var(--text-muted);">${this.formatRelativeTime(poster.lastSeen)}</td>
        `;
        tbody.appendChild(row);
      });
    });
  }

  formatRelativeTime(timestamp) {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just Now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
}