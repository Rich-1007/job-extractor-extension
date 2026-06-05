export class JobTrackerPage {
  constructor() {
    this.container = null;
    this.storageListener = null;
    this.activeTab = 'unapplied'; // Options: 'unapplied' or 'applied'
  }

  render(container) {
    this.container = container;

    // Renders isolated styling and page framework layout
    this.container.innerHTML = `
      <style>
        .tracker-wrapper { display: flex; flex-direction: column; gap: 24px; }
        
        /* Contextual Sub-Navbar */
        .tracker-navbar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 12px;
          background-color: var(--bg-sidebar);
          border: 1px solid var(--border-color);
          padding: 16px 24px;
          border-radius: 8px;
        }
        .tracker-counter {
          font-size: 12px;
          font-weight: 700;
          color: var(--accent-blue);
          background-color: #0c1324;
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid #1e3a8a;
          margin-right: auto;
        }

        /* Action Buttons */
        .tracker-btn {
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
        .tracker-btn-primary { background-color: var(--accent-blue-hover); color: white; }
        .tracker-btn-primary:hover { background-color: #0284c7; }
        .tracker-btn-sec { background-color: #1a2333; color: #cbd5e1; border: 1px solid var(--border-color) !important; }
        .tracker-btn-sec:hover { background-color: #24324a; color: white; }

        /* Navigation Sub-Tabs bar */
        .tracker-tabs-row { display: flex; gap: 8px; border-bottom: 1px solid var(--border-color); padding-bottom: 8px; }
        .tracker-tab-btn { background: none; color: var(--text-muted); font-size: 13px; font-weight: 700; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; }
        .tracker-tab-btn.active { background-color: #1e293b; color: white; }

        /* Multi-column responsive layout container grid */
        .tracker-cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(500px, 1fr)); gap: 20px; width: 100%; }

        /* SaaS Style Card Structure UI */
        .tracker-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3);
          position: relative;
          transition: transform 0.2s, background-color 0.2s;
        }
        .tracker-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; margin-bottom: 12px; }
        .tracker-title-box { display: flex; flex-direction: column; gap: 4px; }
        .tracker-job-title { font-size: 17px; font-weight: 700; color: white; margin: 0; display: flex; align-items: center; gap: 8px; }
        .tracker-title-dot { width: 8px; height: 8px; border-radius: 50%; background-color: var(--accent-blue); display: inline-block; }
        .tracker-company-name { font-size: 13px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        
        .tracker-meta-row { display: flex; flex-wrap: wrap; gap: 12px; font-size: 13px; color: var(--text-muted); margin-bottom: 16px; }
        .tracker-skills-box { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; min-height: auto; }
        .tracker-skill-tag { background: #162235; color: #7dd3fc; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 4px; border: 1px solid #1e293b; }
        .tracker-card-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color); padding-top: 14px; margin-top: auto; flex-wrap: wrap; gap: 12px; }

        /* Switch Toggle Component Layout */
        .tracker-switch-box { display: flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
        .tracker-switch-text { font-size: 11px; font-weight: 800; color: var(--text-muted); letter-spacing: 0.5px; text-transform: uppercase; }
        .tracker-toggle-switch { position: relative; display: inline-block; width: 40px; height: 22px; }
        .tracker-toggle-switch input { opacity: 0; width: 0; height: 0; }
        .tracker-toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #1e293b; border: 1px solid var(--border-color); transition: .2s; border-radius: 34px; }
        .tracker-toggle-slider:before { position: absolute; content: ""; height: 14px; width: 14px; left: 3px; bottom: 3px; background-color: #64748b; transition: .2s; border-radius: 50%; }
        .tracker-toggle-switch input:checked + .tracker-toggle-slider { background-color: #064e3b; border-color: #059669; }
        .tracker-toggle-switch input:checked + .tracker-toggle-slider:before { transform: translateX(18px); background-color: #34d399; }

        /* Integrated Overlay Modal Component */
        .tracker-modal-overlay { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 2000; justify-content: center; align-items: center; backdrop-filter: blur(3px); }
        .tracker-modal-box { background: var(--bg-sidebar); border: 1px solid var(--border-color); border-radius: 8px; padding: 24px; width: 500px; max-width: 90%; display: flex; flex-direction: column; gap: 14px; }
        .tracker-modal-textarea { width: 100%; height: 180px; background: #0a0e1a; color: #34d399; border: 1px solid var(--border-color); border-radius: 6px; padding: 12px; box-sizing: border-box; resize: none; font-family: monospace; font-size: 12px; }
        .tracker-modal-foot { display: flex; justify-content: flex-end; gap: 10px; }

        .tracker-empty-state { text-align: center; color: var(--text-muted); padding: 48px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; font-size: 14px; width: 100%; }
        .pink-highlight { color: #f472b6 !important; font-weight: 700; }
      </style>

      <div class="tracker-wrapper">
        <div class="tracker-navbar">
          <div class="tracker-counter" id="trackerJobsCounter">Total Jobs: 0</div>
          <button class="tracker-btn tracker-btn-primary" id="trackerImportBtn">📥 Import Jobs</button>
          <button class="tracker-btn tracker-btn-sec" id="clearTrackerJobsBtn">🗑 Clear Jobs</button>
        </div>

        <div class="tracker-tabs-row">
          <button class="tracker-tab-btn ${this.activeTab === 'unapplied' ? 'active' : ''}" id="tabTrackerUnapplied">Unapplied Jobs</button>
          <button class="tracker-tab-btn ${this.activeTab === 'applied' ? 'active' : ''}" id="tabTrackerApplied">Applied Jobs</button>
          <button class="tracker-tab-btn ${this.activeTab === 'archive' ? 'active' : ''}" id="tabTrackerArchive">Archive</button>
        </div>

        <div class="tracker-cards-grid" id="trackerCardsGrid"></div>
      </div>

      <div class="tracker-modal-overlay" id="trackerImportModal">
        <div class="tracker-modal-box">
          <h3 style="margin: 0; color: white;">Import Processed JSON Dataset</h3>
          <textarea class="tracker-modal-textarea" id="trackerJsonTextArea" placeholder='[{"jobTitle": "Role Name", "company": "Firm Name", ...}]'></textarea>
          <div class="tracker-modal-foot">
            <button class="tracker-btn tracker-btn-sec" id="closeTrackerModalBtn">Cancel</button>
            <button class="tracker-btn tracker-btn-sec" style="color: var(--accent-blue);" id="pasteSubmitTrackerBtn">Paste & Submit</button>
            <button class="tracker-btn tracker-btn-primary" id="submitTrackerJsonBtn">Submit</button>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
    this.loadAndRenderTrackerData();
    this.setupStorageSynchronization();
  }



  bindEvents() {
    const modal = this.container.querySelector('#trackerImportModal');
    const textarea = this.container.querySelector('#trackerJsonTextArea');

    this.container.querySelector('#trackerImportBtn').addEventListener('click', () => { modal.style.display = 'flex'; });
    this.container.querySelector('#closeTrackerModalBtn').addEventListener('click', () => { modal.style.display = 'none'; textarea.value = ''; });
    
    this.container.querySelector('#submitTrackerJsonBtn').addEventListener('click', () => this.processImportedJSON(textarea.value));
    this.container.querySelector('#pasteSubmitTrackerBtn').addEventListener('click', () => {
      navigator.clipboard.readText().then(text => {
        textarea.value = text;
        this.processImportedJSON(text);
      }).catch(() => { window.showToast("Failed to read metrics from clipboard.", "warning"); });
    });

    // Context-Aware Clean-up Core Module Listener
    this.container.querySelector('#clearTrackerJobsBtn').addEventListener('click', () => {
      const currentTab = this.activeTab;
      let labelText = currentTab === 'unapplied' ? 'Unapplied' : (currentTab === 'applied' ? 'Applied' : 'Archived');
      
      window.showConfirmModal(`Are you sure you want to wipe all ${labelText} job entries from the current view?`, () => {
        chrome.storage.local.get({ importedTrackerJobs: [] }, (res) => {
          const allJobs = res.importedTrackerJobs || [];
          let filteredStorageJobs = [];

          if (currentTab === 'unapplied') {
            filteredStorageJobs = allJobs.filter(j => j.isApplied || j.isArchived);
          } else if (currentTab === 'applied') {
            filteredStorageJobs = allJobs.filter(j => !j.isApplied || j.isArchived);
          } else if (currentTab === 'archive') {
            filteredStorageJobs = allJobs.filter(j => !j.isArchived);
          }

          chrome.storage.local.set({ importedTrackerJobs: filteredStorageJobs }, () => {
            window.showToast(`${labelText} entries successfully cleared.`, "success");
          });
        });
      });
    });

    // Navigation Sub-Tab Click Bindings
    this.container.querySelector('#tabTrackerUnapplied').addEventListener('click', () => this.switchSubTab('unapplied'));
    this.container.querySelector('#tabTrackerApplied').addEventListener('click', () => this.switchSubTab('applied'));
    this.container.querySelector('#tabTrackerArchive').addEventListener('click', () => this.switchSubTab('archive'));
  }

  switchSubTab(tabMode) {
    this.activeTab = tabMode;
    this.container.querySelector('#tabTrackerUnapplied').classList.toggle('active', tabMode === 'unapplied');
    this.container.querySelector('#tabTrackerApplied').classList.toggle('active', tabMode === 'applied');
    this.container.querySelector('#tabTrackerArchive').classList.toggle('active', tabMode === 'archive');
    this.loadAndRenderTrackerData();
  }




  setupStorageSynchronization() {
    if (this.storageListener) {
      chrome.storage.onChanged.removeListener(this.storageListener);
    }
    this.storageListener = (changes, areaName) => {
      if (areaName === 'local' && (changes.importedTrackerJobs || changes.jobVisitsTracker)) {
        this.loadAndRenderTrackerData();
      }
    };
    chrome.storage.onChanged.addListener(this.storageListener);
  }



  



  processImportedJSON(jsonText) {
    try {
      const parsedData = JSON.parse(jsonText.trim());
      if (!Array.isArray(parsedData)) throw new Error("Input data configuration must be structured as an array matrix.");

      chrome.storage.local.get({ importedTrackerJobs: [] }, (res) => {
        let existingJobs = res.importedTrackerJobs || [];
        let importedCount = 0;

        parsedData.forEach((item, idx) => {
          const uniqueKeyLink = item.applyLink || "";
          if (!uniqueKeyLink) return; // Discard invalid rows missing validation key links

          const isDuplicateInStorage = existingJobs.some(j => (j.applyLink === uniqueKeyLink || j.url === uniqueKeyLink));

          if (!isDuplicateInStorage) {
            existingJobs.push({
              id: item.id || `tracker-uid-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
              jobTitle: item.jobTitle || 'No Data',
              company: item.company || 'No Data',
              postedBy: item.postedBy || 'No Data',
              experience: item.experience || 'No Data',
              location: item.location || 'No Data',
              topSkills: Array.isArray(item.topSkills) ? item.topSkills : [],
              applyLink: uniqueKeyLink,
              url: uniqueKeyLink, // Background compatibility logic binding
              isApplied: false,
              appliedTimestamp: null,
              // Map the two new fields securely into local storage
              "SAP MM Relevance": item["SAP MM Relevance"] || "0%",
              "Relevant Experience": item["Relevant Experience"] || "No Data"
            });
            importedCount++;
          }
        });

        chrome.storage.local.set({ importedTrackerJobs: existingJobs }, () => {
          this.container.querySelector('#trackerImportModal').style.display = 'none';
          this.container.querySelector('#trackerJsonTextArea').value = '';
          window.showToast(`Import completed. Parsed ${importedCount} new unique items!`, "success");
        });
      });
    } catch (err) {
      window.showToast(`Import Aborted: Invalid structure framework notation parsing layout.`, "error");
    }
  }

  
  

  // loadAndRenderTrackerData() {
  //   const grid = this.container.querySelector('#trackerCardsGrid');
  //   const counterBadge = this.container.querySelector('#trackerJobsCounter');
  //   if (!grid || !counterBadge) return;

  //   // Fetch our brand new permanent visits tracking database map
  //   chrome.storage.local.get({ importedTrackerJobs: [], jobVisitsTracker: {} }, (res) => {
  //     const allJobs = res.importedTrackerJobs || [];
  //     const visitsTracker = res.jobVisitsTracker || {};

  //     counterBadge.innerText = `Total Jobs: ${allJobs.length}`;

  //     const filteredDataset = allJobs.filter(j => this.activeTab === 'applied' ? j.isApplied : !j.isApplied);

  //     grid.innerHTML = '';
  //     if (filteredDataset.length === 0) {
  //       grid.innerHTML = `<div class="tracker-empty-state">No job postings located within the ${this.activeTab} workspace layer container.</div>`;
  //       return;
  //     }

  //     filteredDataset.forEach((job) => {
  //       const cleanUrl = (job.applyLink || "").split('?')[0];
        
  //       // Read tracking parameters safely from URL primary keys
  //       const urlRecord = visitsTracker[cleanUrl] || { visitCount: 0, lastVisited: 0 };
  //       const currentVisits = urlRecord.visitCount || 0;

  //       const formatField = (fieldVal) => {
  //         if (!fieldVal || String(fieldVal).trim().toLowerCase() === 'no data') {
  //           return `<span class="pink-highlight">No Data</span>`;
  //         }
  //         return fieldVal;
  //       };



  //       const card = document.createElement('div');
  //       card.className = 'tracker-card';

  //       // Read the two brand new JSON fields safely
  //       const sapRelevance = job["SAP MM Relevance"] || "0%";
  //       const relevantExpText = job["Relevant Experience"] || "No Data";

  //       let skillsHtml = '';
  //       const skillsArray = job.topSkills || [];
  //       if (skillsArray.length > 0) {
  //         skillsArray.slice(0, 7).forEach(skill => {
  //           skillsHtml += `<span class="tracker-skill-tag">${skill}</span>`;
  //         });
  //       } else {
  //         skillsHtml = `<span style="color: var(--text-muted); font-size: 12px; font-style: italic;">No skills listed</span>`;
  //       }

  //       card.innerHTML = `
  //         <div class="card-top-header" style="position: relative; display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; width: 100%;">
  //           <div class="tracker-title-box" style="padding-right: 120px;">
  //             <h3 class="tracker-job-title"><span class="tracker-title-dot"></span> ${formatField(job.jobTitle)}</h3>
  //             <span class="tracker-company-name">${formatField(job.company)}</span>
  //           </div>
  //           <!-- Clean modern display matching requirements in the top right corner -->
  //           <div style="position: absolute; top: 0; right: 0; background-color: #1a2436; border: 1px solid var(--border-color); padding: 6px 12px; border-radius: 6px; text-align: center; min-width: 80px;">
  //             <span style="font-size: 12px; font-weight: 800; color: ${currentVisits >= 5 ? 'var(--accent-danger)' : 'var(--accent-blue)'};">
  //               ${currentVisits} ${currentVisits === 1 ? 'VISIT' : 'VISITS'}
  //             </span>
  //           </div>
  //         </div>

  //         <div class="tracker-meta-row" style="margin-top: 12px;">
  //           <span>📍 ${formatField(job.location)}</span>
  //           <span>💼 ${formatField(job.experience)}</span>
  //           <span>👤 Sourced: ${formatField(job.postedBy)}</span>
  //         </div>

  //         <!-- Modern Progress Track Indicator for SAP MM Relevance -->
  //         <div style="margin-bottom: 14px; display: flex; align-items: center; gap: 10px; background: #0c121f; padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border-color);">
  //           <span style="font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap;">SAP MM Match:</span>
  //           <div style="background: #1e293b; border-radius: 10px; height: 6px; width: 100%; overflow: hidden; position: relative;">
  //             <div style="background: linear-gradient(90deg, var(--accent-blue), var(--accent-success)); height: 100%; width: ${sapRelevance}; border-radius: 10px;"></div>
  //           </div>
  //           <span style="font-size: 12px; font-weight: 800; color: var(--accent-blue);">${sapRelevance}</span>
  //         </div>

  //         <!-- Highlighted Callout Box for AI Experience Insights -->
  //         <div style="margin-bottom: 14px; font-size: 12.5px; line-height: 1.5; color: #cbd5e1; background: #070b14; padding: 10px 14px; border-radius: 6px; border-left: 3px solid var(--accent-blue);">
  //           <strong style="font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); display: block; margin-bottom: 4px;">Experience Insights:</strong>
  //           ${formatField(relevantExpText)}
  //         </div>

  //         <div class="tracker-skills-box">
  //           ${skillsHtml}
  //         </div>

  //         <div class="tracker-card-footer">




  //           <div class="tracker-switch-box">
  //             <label class="tracker-toggle-switch">
  //               <input type="checkbox" class="tracker-apply-toggle" data-id="${job.id}" ${job.isApplied ? 'checked' : ''}>
  //               <span class="tracker-toggle-slider"></span>
  //             </label>
  //             <span class="tracker-switch-text">MARK APPLIED</span>
  //           </div>
  //           <button class="tracker-btn tracker-btn-primary tracker-link-btn" data-url="${job.applyLink || ''}" style="cursor: pointer;">Apply Now ↗</button>
  //         </div>
  //       `;

  //       // Interactive Element Action Event Bindings with Local Persistence Visit Loggers
  //       card.querySelector('.tracker-link-btn').addEventListener('click', (e) => {
  //         const targetUrl = e.target.getAttribute('data-url');
  //         if (!targetUrl || targetUrl.trim().toLowerCase() === 'no data' || targetUrl === '') {
  //           window.showToast("Cannot process navigation route. Apply link is missing or invalid.", "warning");
  //           return;
  //         }

  //         const cleanUrl = targetUrl.split('?')[0];
          
  //         // Pull, update, and write tracking items back to local disk safely
  //         chrome.storage.local.get({ jobVisitsTracker: {} }, (store) => {
  //           let trackingMap = store.jobVisitsTracker || {};
  //           if (!trackingMap[cleanUrl]) {
  //             trackingMap[cleanUrl] = { url: cleanUrl, visitCount: 0, lastVisited: 0 };
  //           }
            
  //           trackingMap[cleanUrl].visitCount += 1;
  //           trackingMap[cleanUrl].lastVisited = Date.now();

  //           chrome.storage.local.set({ jobVisitsTracker: trackingMap }, () => {
  //             chrome.tabs.create({ url: targetUrl, active: false });
  //           });
  //         });
  //       });

  //       card.querySelector('.tracker-apply-toggle').addEventListener('change', (e) => {
  //         const targetId = e.target.getAttribute('data-id');
  //         const statusState = e.target.checked;
          
  //         const jobIdx = allJobs.findIndex(j => j.id === targetId);
  //         if (jobIdx !== -1) {
  //           allJobs[jobIdx].isApplied = statusState;
  //           allJobs[jobIdx].appliedTimestamp = statusState ? Date.now() : null;
  //           chrome.storage.local.set({ importedTrackerJobs: allJobs });
  //         }
  //       });

  //       grid.appendChild(card);
  //     });
  //   });
  // }



  loadAndRenderTrackerData() {
    const grid = this.container.querySelector('#trackerCardsGrid');
    const counterBadge = this.container.querySelector('#trackerJobsCounter');
    if (!grid || !counterBadge) return;

    chrome.storage.local.get({ importedTrackerJobs: [], jobVisitsTracker: {} }, (res) => {
      let allJobs = res.importedTrackerJobs || [];
      const visitsTracker = res.jobVisitsTracker || {};
      
      const oneMonthAgoLimit = Date.now() - (30 * 24 * 60 * 60 * 1000);
      let storageNeedsMaintenanceUpdate = false;

      // 1. Automatic Archive 1-Month Retention Eviction Processor
      const validActiveJobs = allJobs.filter(job => {
        if (job.isArchived && job.archivedTimestamp && job.archivedTimestamp < oneMonthAgoLimit) {
          storageNeedsMaintenanceUpdate = true;
          return false;
        }
        return true;
      });

      if (storageNeedsMaintenanceUpdate) {
        allJobs = validActiveJobs;
        chrome.storage.local.set({ importedTrackerJobs: allJobs });
      }

      // 2. Map clean target URLs for Historical Archive Match Detection
      const archivedUrlsIndex = new Set(
        allJobs.filter(j => j.isArchived).map(j => (j.applyLink || "").split('?')[0])
      );

      // 3. Tab Context Routing Isolation
      let filteredDataset = [];
      if (this.activeTab === 'unapplied') {
        filteredDataset = allJobs.filter(j => !j.isApplied && !j.isArchived);
      } else if (this.activeTab === 'applied') {
        filteredDataset = allJobs.filter(j => j.isApplied && !j.isArchived);
      } else if (this.activeTab === 'archive') {
        filteredDataset = allJobs.filter(j => j.isArchived);
      }

      // Context-Aware Counter Badge synchronization
      counterBadge.innerText = `Total Jobs: ${filteredDataset.length}`;

      grid.innerHTML = '';
      if (filteredDataset.length === 0) {
        grid.innerHTML = `<div class="tracker-empty-state">No job postings located within the ${this.activeTab} workspace layer container.</div>`;
        return;
      }

      filteredDataset.forEach((job) => {
        const cleanUrl = (job.applyLink || "").split('?')[0];
        const urlRecord = visitsTracker[cleanUrl] || { visitCount: 0, lastVisited: 0 };
        const currentVisits = urlRecord.visitCount || 0;

        const sapRelevance = job["SAP MM Relevance"] || "0%";
        const relevantExpText = job["Relevant Experience"] || "No Data";

        // Check if item shares a clean URL matching any archived records
        const hasBeenArchivedPreviously = this.activeTab !== 'archive' && archivedUrlsIndex.has(cleanUrl);
        const dynamicHighlightStyles = hasBeenArchivedPreviously 
          ? `background-color: #2c1a0c !important; border-color: #b45309 !important;` 
          : '';

        const formatField = (fieldVal) => {
          if (!fieldVal || String(fieldVal).trim().toLowerCase() === 'no data') {
            return `<span class="pink-highlight">No Data</span>`;
          }
          return fieldVal;
        };

        let skillsHtml = '';
        const skillsArray = job.topSkills || [];
        if (skillsArray.length > 0) {
          skillsArray.slice(0, 7).forEach(skill => {
            skillsHtml += `<span class="tracker-skill-tag">${skill}</span>`;
          });
        } else {
          skillsHtml = `<span style="color: var(--text-muted); font-size: 12px; font-style: italic;">No skills listed</span>`;
        }

        const card = document.createElement('div');
        card.className = 'tracker-card';
        if (dynamicHighlightStyles) card.setAttribute('style', dynamicHighlightStyles);

        card.innerHTML = `
          <div class="card-top-header" style="position: relative; display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; width: 100%;">
            <div class="tracker-title-box" style="padding-right: 120px;">
              <h3 class="tracker-job-title"><span class="tracker-title-dot"></span> ${formatField(job.jobTitle)}</h3>
              <span class="tracker-company-name">${formatField(job.company)}</span>
            </div>
            <div style="position: absolute; top: 0; right: 0; background-color: #1a2436; border: 1px solid var(--border-color); padding: 6px 12px; border-radius: 6px; text-align: center; min-width: 80px;">
              <span style="font-size: 12px; font-weight: 800; color: ${currentVisits >= 5 ? 'var(--accent-danger)' : 'var(--accent-blue)'};">
                ${currentVisits} ${currentVisits === 1 ? 'VISIT' : 'VISITS'}
              </span>
            </div>
          </div>

          <div class="tracker-meta-row" style="margin-top: 12px;">
            <span>📍 ${formatField(job.location)}</span>
            <span>💼 ${formatField(job.experience)}</span>
            <span>👤 Sourced: ${formatField(job.postedBy)}</span>
          </div>

          <div style="margin-bottom: 14px; display: flex; align-items: center; gap: 10px; background: #0c121f; padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border-color);">
            <span style="font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap;">SAP MM Match:</span>
            <div style="background: #1e293b; border-radius: 10px; height: 6px; width: 100%; overflow: hidden; position: relative;">
              <div style="background: linear-gradient(90deg, var(--accent-blue), var(--accent-success)); height: 100%; width: ${sapRelevance}; border-radius: 10px;"></div>
            </div>
            <span style="font-size: 12px; font-weight: 800; color: var(--accent-blue);">${sapRelevance}</span>
          </div>

          <div style="margin-bottom: 14px; font-size: 12.5px; line-height: 1.5; color: #cbd5e1; background: #070b14; padding: 10px 14px; border-radius: 6px; border-left: 3px solid var(--accent-blue);">
            <strong style="font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); display: block; margin-bottom: 4px;">Experience Insights:</strong>
            ${formatField(relevantExpText)}
          </div>

          <div class="tracker-skills-box">
            ${skillsHtml}
          </div>




          

          <div class="tracker-card-footer">
            <div class="tracker-switch-box">
              <label class="tracker-toggle-switch">
                <input type="checkbox" class="tracker-apply-toggle" data-id="${job.id}" ${job.isApplied ? 'checked' : ''}>
                <span class="tracker-toggle-slider"></span>
              </label>
              <span class="tracker-switch-text">MARK APPLIED</span>
            </div>

            <div style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
              <input type="checkbox" class="tracker-archive-toggle" data-id="${job.id}" ${job.isArchived ? 'checked' : ''} style="accent-color: var(--accent-danger); cursor: pointer; width: 16px; height: 16px;">
              <span style="font-size: 11px; font-weight: 800; color: var(--accent-danger); letter-spacing: 0.5px; text-transform: uppercase;">Archive</span>
            </div>

            <button class="tracker-btn tracker-btn-sec tracker-search-btn" data-company="${job.company || ''}" data-location="${job.location || ''}" style="cursor: pointer; padding: 8px 12px;">🔍 Google It</button>

            <button class="tracker-btn tracker-btn-primary tracker-link-btn" data-url="${job.applyLink || ''}" style="cursor: pointer;">Apply Now ↗</button>
          </div>


          
        `;

        // New Automated Google Background Search Tab Binding Action
        card.querySelector('.tracker-search-btn').addEventListener('click', (e) => {
          const compName = e.target.getAttribute('data-company') || '';
          const locName = e.target.getAttribute('data-location') || '';
          
          let queryTerms = [];
          if (compName && compName.toLowerCase() !== 'no data') queryTerms.push(compName);
          if (locName && locName.toLowerCase() !== 'no data') queryTerms.push(locName);
          
          if (queryTerms.length === 0) {
            window.showToast("Cannot perform search. Company and location names are empty.", "warning");
            return;
          }
          
          const targetSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(queryTerms.join(' '))}`;
          chrome.tabs.create({ url: targetSearchUrl, active: false });
        });




        // Action Click Event Bindings
        card.querySelector('.tracker-link-btn').addEventListener('click', (e) => {
          const targetUrl = e.target.getAttribute('data-url');
          if (!targetUrl || targetUrl.trim().toLowerCase() === 'no data' || targetUrl === '') {
            window.showToast("Cannot process navigation route. Apply link is missing or invalid.", "warning");
            return;
          }

          const nestedCleanUrl = targetUrl.split('?')[0];
          chrome.storage.local.get({ jobVisitsTracker: {} }, (store) => {
            let trackingMap = store.jobVisitsTracker || {};
            if (!trackingMap[nestedCleanUrl]) {
              trackingMap[nestedCleanUrl] = { url: nestedCleanUrl, visitCount: 0, lastVisited: 0 };
            }
            trackingMap[nestedCleanUrl].visitCount += 1;
            trackingMap[nestedCleanUrl].lastVisited = Date.now();

            chrome.storage.local.set({ jobVisitsTracker: trackingMap }, () => {
              chrome.tabs.create({ url: targetUrl, active: false });
            });
          });
        });

        card.querySelector('.tracker-apply-toggle').addEventListener('change', (e) => {
          const targetId = e.target.getAttribute('data-id');
          const statusState = e.target.checked;
          
          const jobIdx = allJobs.findIndex(j => j.id === targetId);
          if (jobIdx !== -1) {
            allJobs[jobIdx].isApplied = statusState;
            allJobs[jobIdx].appliedTimestamp = statusState ? Date.now() : null;
            chrome.storage.local.set({ importedTrackerJobs: allJobs });
          }
        });

        // Archive Switch Operational Listener Handler
        card.querySelector('.tracker-archive-toggle').addEventListener('change', (e) => {
          const targetId = e.target.getAttribute('data-id');
          const statusState = e.target.checked;

          const jobIdx = allJobs.findIndex(j => j.id === targetId);
          if (jobIdx !== -1) {
            allJobs[jobIdx].isArchived = statusState;
            allJobs[jobIdx].archivedTimestamp = statusState ? Date.now() : null;
            chrome.storage.local.set({ importedTrackerJobs: allJobs }, () => {
              window.showToast(statusState ? "Job listing moved to Archive." : "Job restored to active list.", "success");
            });
          }
        });

        grid.appendChild(card);
      });
    });
  }




}