export class RawJobsPage {
  constructor() {
    this.container = null;
    this.storageListener = null;
  }

  render(container) {
    this.container = container;
    
    // Injects component-scoped CSS layout styles safely
    this.container.innerHTML = `
      <style>
        .raw-page-wrapper { display: flex; flex-direction: column; gap: 24px; }
        
        /* Inner Page Action Navbar Styles */
        .raw-navbar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 12px;
          background-color: var(--bg-sidebar);
          border: 1px solid var(--border-color);
          padding: 16px 24px;
          border-radius: 8px;
        }
        .raw-counter-badge {
          font-size: 12px;
          font-weight: 700;
          color: var(--accent-blue);
          background-color: #0c1324;
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid #1e3a8a;
          margin-right: auto;
        }
        .raw-workflow-hub {
          display: flex;
          align-items: center;
          background-color: var(--bg-main);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          padding: 3px;
        }
        .raw-toggle-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          color: var(--text-muted);
          padding: 0 12px;
          cursor: pointer;
          user-select: none;
        }
        .raw-toggle-label input { margin: 0; cursor: pointer; }
        
        /* Action Buttons */
        .raw-btn {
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
        .raw-btn-primary { background-color: var(--accent-blue-hover); color: white; }
        .raw-btn-primary:hover { background-color: #0284c7; }
        .raw-btn-sec { background-color: #1a2333; color: #cbd5e1; border: 1px solid var(--border-color) !important; }
        .raw-btn-sec:hover { background-color: #24324a; color: white; }
        .raw-btn-danger { background-color: #241616; color: var(--accent-danger); border: 1px solid #4a1d1d !important; }
        .raw-btn-danger:hover { background-color: #3b1d1d; color: #f87171; }

        /* Feed List Layout Stream */
        .raw-feed-stream { display: flex; flex-direction: column; gap: 16px; width: 100%; }
        
        /* Premium Card Layout */
        .raw-job-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.15);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .raw-card-header { display: flex; justify-content: space-between; align-items: center; }
        .raw-platform-profile { display: flex; align-items: center; gap: 12px; }
        .raw-avatar-box { width: 40px; height: 40px; background-color: #1e293b; border: 1px solid var(--border-color); border-radius: 8px; display: flex; align-items: center; justify-content: center; }
        .raw-avatar-box svg { width: 20px; height: 20px; }
        .raw-meta-info { display: flex; flex-direction: column; gap: 2px; }
        .raw-platform-name { font-size: 14px; font-weight: 700; color: white; }
        .raw-time-label { font-size: 12px; color: var(--text-muted); }
        .raw-right-badge-group { display: flex; align-items: center; gap: 16px; }
        .raw-entry-tag { font-size: 12px; font-weight: 800; color: var(--text-muted); letter-spacing: 1px; text-transform: uppercase; background: #1e293b; padding: 6px 12px; border-radius: 4px; }
        .raw-card-delete-btn { background: none; border: none; color: var(--text-muted); font-size: 13px; font-weight: 700; cursor: pointer; padding: 6px 12px; border-radius: 4px; border: 1px solid var(--border-color); transition: all 0.2s; }
        .raw-card-delete-btn:hover { color: var(--accent-danger); background-color: #241616; border-color: #4a1d1d; }
        .raw-main-job-title { font-size: 20px; font-weight: 700; color: white; margin: 4px 0 0 0; }
        .raw-anchor-link-row { display: inline-flex; align-items: center; gap: 6px; color: var(--accent-blue); font-size: 13px; text-decoration: none; font-weight: 500; width: fit-content; }
        .raw-anchor-link-row:hover { color: var(--accent-blue-hover); text-decoration: underline; }
        .raw-anchor-link-row svg { width: 14px; height: 14px; fill: currentColor; }
        
        /* Full visible content block with no card scrollbars */
        .raw-content-block { white-space: pre-wrap; font-size: 13.5px; line-height: 1.6; color: #cbd5e1; background: #070b14; padding: 18px; border-radius: 8px; border: 1px solid var(--border-color); height: auto; overflow: visible; }
        .raw-empty-state { text-align: center; color: var(--text-muted); padding: 48px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; font-size: 14px; font-weight: 500; }
      </style>

      <div class="raw-page-wrapper">
        <div class="raw-navbar">
          <div class="raw-counter-badge" id="rawCounterBadge">Raw Jobs: 0</div>
          <div class="raw-workflow-hub">
            <label class="raw-toggle-label">
              <input type="checkbox" id="rawLinkedinToggle"> Include LinkedIn Feed Posts
            </label>
            <button class="raw-btn raw-btn-primary" id="rawPageCopyBtn">📄 Copy All Jobs (AI Ready)</button>
          </div>
          <button class="raw-btn raw-btn-sec" id="cleanRawDataBtn">🗑 Clean Raw Data</button>
          <button class="raw-btn raw-btn-danger" id="clearAllDataBtn">🚨 Clear All Data</button>
        </div>
        <div class="raw-feed-stream" id="rawFeedStream"></div>
      </div>
    `;

    this.bindEvents();
    this.loadAndRenderData();
    this.setupStorageSynchronization();
  }

  bindEvents() {
    // Action Logic Event Listeners
    this.container.querySelector('#rawPageCopyBtn').addEventListener('click', () => this.executeCopyWorkflow());
    
    this.container.querySelector('#cleanRawDataBtn').addEventListener('click', () => {
      window.showConfirmModal("Are you sure you want to clean raw captured jobs data?", () => {
        chrome.storage.local.set({ savedJobs: [] }, () => {
          window.showToast("Raw entries cleared successfully.", "success");
        });
      });
    });

    this.container.querySelector('#clearAllDataBtn').addEventListener('click', () => {
      window.showConfirmModal("🚨 Delete ALL extension storage tables, counters, jobs data, and configuration logs?", () => {
        chrome.storage.local.clear(() => {
          window.showToast("All extension data tables dropped completely.", "warning");
        });
      });
    });

    // Checkbox toggle status mapping
    const toggle = this.container.querySelector('#rawLinkedinToggle');
    chrome.storage.local.get({ includeLinkedin: false }, (res) => {
      toggle.checked = res.includeLinkedin;
    });
    toggle.addEventListener('change', () => {
      chrome.storage.local.set({ includeLinkedin: toggle.checked });
    });
  }

  setupStorageSynchronization() {
    // Automatic live synchronization wrapper
    if (this.storageListener) {
      chrome.storage.onChanged.removeListener(this.storageListener);
    }
    this.storageListener = (changes, areaName) => {
      if (areaName === 'local') {
        this.loadAndRenderData();
        if (changes.includeLinkedin && this.container.querySelector('#rawLinkedinToggle')) {
          this.container.querySelector('#rawLinkedinToggle').checked = changes.includeLinkedin.newValue;
        }
      }
    };
    chrome.storage.onChanged.addListener(this.storageListener);
  }

  loadAndRenderData() {
    const stream = this.container.querySelector('#rawFeedStream');
    const badge = this.container.querySelector('#rawCounterBadge');
    if (!stream || !badge) return;

    chrome.storage.local.get({ savedJobs: [] }, (result) => {
      const jobs = result.savedJobs || [];
      badge.innerText = `Raw Jobs: ${jobs.length}`;

      if (jobs.length === 0) {
        stream.innerHTML = `<div class="raw-empty-state">No listings tracked in raw queue database yet. Use the floating capture widget to add items.</div>`;
        return;
      }

      stream.innerHTML = '';
      jobs.forEach((job, index) => {
        const card = document.createElement('div');
        card.className = 'raw-job-card';

        const url = job.url || '';
        let platformName = 'Web Source';
        let subtitleText = 'Just Now • Scraped';
        let iconSvg = `<svg viewBox="0 0 24 24" fill="#cbd5e1"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 12 10 10-4.48 10-12S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`;

        if (url.includes('linkedin.com')) {
          platformName = 'LinkedIn Premium Feed';
          subtitleText = '15 mins ago • Priority';
          iconSvg = `<svg viewBox="0 0 24 24" fill="#0a66c2"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`;
        } else if (url.includes('internshala.com')) {
          platformName = 'Internshala';
          subtitleText = '2 mins ago • Scraped';
          iconSvg = `<svg viewBox="0 0 24 24" fill="#0ea5e9"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z M5 13.18v4L12 21l7-3.82v-4L12 17L5 13.18z"/></svg>`;
        } else if (url.includes('naukri.com')) {
          platformName = 'Naukri India';
          subtitleText = '5 mins ago • Scraped';
          iconSvg = `<svg viewBox="0 0 24 24" fill="#475569"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8.5 11.5H9v-5H7.5V9H11.5v6.5zm5 0h-2.5v-5H12.5V9h4v6.5z"/></svg>`;
        } else if (url.includes('foundit.in')) {
          platformName = 'Foundit Portal';
          subtitleText = '10 mins ago • Scraped';
          iconSvg = `<svg viewBox="0 0 24 24" fill="#a855f7"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 12 10 10-4.48 10-12S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`;
        } else if (url.includes('indeed.com')) {
          platformName = 'Indeed Engine';
          subtitleText = '8 mins ago • Scraped';
          iconSvg = `<svg viewBox="0 0 24 24" fill="#2563eb"><path d="M4 4h16v16H4V4zm4 5h2v6H8V9zm4 0h4v2h-4v4h4v2h-6V9z"/></svg>`;
        }

        let displayLink = url.replace(/https?:\/\/(www\.)?/, '');
        if (displayLink.length > 55) displayLink = displayLink.substring(0, 52) + '...';

        let cleanPayload = job.payload || '';
        if (cleanPayload.startsWith('---\"')) cleanPayload = cleanPayload.replace('---\"', '');
        if (cleanPayload.endsWith('\"---')) cleanPayload = cleanPayload.slice(0, -4);

        card.innerHTML = `
          <div class="raw-card-header">
            <div class="raw-platform-profile">
              <div class="raw-avatar-box">${iconSvg}</div>
              <div class="raw-meta-info">
                <span class="raw-platform-name">${platformName}</span>
                <span class="raw-time-label">${subtitleText}</span>
              </div>
            </div>
            <div class="raw-right-badge-group">
              <span class="raw-entry-tag">JOB ENTRY ${index + 1}</span>
              <button class="raw-card-delete-btn" data-index="${index}">✕ Delete</button>
            </div>
          </div>
          <h2 class="raw-main-job-title">${job.title || 'Untitled Captured Position'}</h2>
          <a class="raw-anchor-link-row" href="${url}" target="_blank">
            <svg viewBox="0 0 24 24"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>
            ${displayLink}
          </a>
          <div class="raw-content-block">${cleanPayload.trim()}</div>
        `;

        card.querySelector('.raw-card-delete-btn').addEventListener('click', (e) => {
          const idx = parseInt(e.target.getAttribute('data-index'));
          window.showConfirmModal(`Delete job entry #${idx + 1} from your raw data table?`, () => {
            jobs.splice(idx, 1);
            chrome.storage.local.set({ savedJobs: jobs }, () => {
              window.showToast("Job record removed safely.", "success");
            });
          });
        });

        stream.appendChild(card);
      });
    });
  }

  executeCopyWorkflow() {
    chrome.storage.local.get({ savedJobs: [] }, (result) => {
      const jobs = result.savedJobs || [];
      if (jobs.length === 0) {
        alert("Queue is completely empty.");
        return;
      }

      const includeLinkedin = this.container.querySelector('#rawLinkedinToggle').checked;
      let filteredJobs = jobs;
      if (!includeLinkedin) {
        filteredJobs = filteredJobs.filter(job => !job.url.includes('linkedin.com'));
      }

    //   let text = `Below is raw job listing data captured from multiple platforms.\n` +
    // `Analyze every job entry and return ONLY the job openings that satisfy ALL of the following conditions:\n\n` +

    // `* Experience Required: Less than 1 year (includes fresher, entry-level, no experience required, 0–1 year)\n` +
    // `* Location: India only (exclude overseas, non-Indian locations, global-only remote roles, and clearly non-Indian jobs)\n` +
    // `* If the Job Description contains any mandatory requirement, qualification, technology, certification, skill, tool, or responsibility, make sure its most relevant keyword included in the topSkills field. The topSkills list should prioritize mandatory and explicitly required skills before optional or preferred skills whenever possible.\n` +
    // `* Duplicates: Intelligently detect and remove duplicate job postings, even if wording differs or they originate from different platforms\n` +
    // `* For each qualifying job, extract and return structured data in the following JSON format:\n\n` +

    // `{\n` +
    // `  "jobTitle": "",\n` +
    // `  "company": "",\n` +
    // `  "postedBy": "",\n` +
    // `  "experience": "",\n` +
    // `  "location": "",\n` +
    // `  "topSkills": [],\n` +
    // `  "applyLink": ""\n` +
    // `}\n\n` +

    // `Rules:\n\n` +

    // `* Return a JSON array only\n` +
    // `* Do not return markdown\n` +
    // `* Do not return explanations\n` +
    // `* Do not return comments\n` +
    // `* Do not return notes before or after the JSON\n` +
    // `* If a field is unavailable, return an empty string (No Data)\n` +
    // `* Extract up to Top 7 relevant skills for topSkills\n` +
    // `* Preserve the original job information as accurately as possible\n` +
    // `* Normalize duplicate jobs into a single JSON object\n` +
    // `* The response MUST start with [ and end with ]\n` +
    // `* Output MUST be valid JSON that can be parsed directly using JSON.parse()\n\n` +

    // `Return ONLY the final JSON array and absolutely nothing outside the JSON.\n\n` +

    // `Raw Job Data:\n`;


    let text = `Below is raw job listing data captured from multiple platforms.\n` +
    `Analyze every job entry and return ONLY the job openings that satisfy ALL of the following conditions:\n\n` +

    `* Experience Required: Less than 1 year (includes fresher, entry-level, no experience required, 0–1 year)\n` +
    `* Location: India only (exclude overseas, non-Indian locations, global-only remote roles, and clearly non-Indian jobs)\n` +
    `* If the Job Description contains any mandatory requirement, qualification, technology, certification, skill, tool, or responsibility, make sure its most relevant keyword is included in the topSkills field. The topSkills list should prioritize mandatory and explicitly required skills before optional or preferred skills whenever possible.\n` +
    `* Duplicates: Intelligently detect and remove duplicate job postings, even if wording differs or they originate from different platforms\n` +
    `* For each qualifying job, extract and return structured data in the following JSON format:\n\n` +

    `{\n` +
    `  "jobTitle": "",\n` +
    `  "company": "",\n` +
    `  "postedBy": "",\n` +
    `  "experience": "",\n` +
    `  "location": "",\n` +
    `  "topSkills": [],\n` +
    `  "applyLink": "",\n` +
    `  "SAP MM Relevance": "",\n` +
    `  "Relevant Experience": ""\n` +
    `}\n\n` +

    `---\n\n` +

    `## SECTION A — STANDARD FIELD EXTRACTION RULES (Prompt 1)\n\n` +

     `* Return a JSON array only\n` +
    `* Do not return markdown\n` +
    `* Do not return explanations\n` +
    `* Do not return comments\n` +
    `* Do not return notes before or after the JSON\n` +
    `* If a field is unavailable, return an empty string (No Data)\n` +
    `* Extract up to Top 7 relevant skills for topSkills\n` +
    `* Preserve the original job information as accurately as possible\n` +
    `* Normalize duplicate jobs into a single JSON object\n` +
    `* The response MUST start with [ and end with ]\n` +
    `* Output MUST be valid JSON that can be parsed directly using JSON.parse()\n\n` +
    `* The "applyLink" field is available as the URL for every job entry.\n\n` +


    `---\n\n` +

    `## SECTION B — FRESHER VIABILITY VERDICT (Prompt 2)\n` +
    `## Populates the "Relevant Experience" field\n\n` +

    `For each qualifying job, apply the following analysis to populate the "Relevant Experience" field.\n\n` +

    `### Role\n` +
    `You are a brutally honest Job Description Analyzer. Your sole function is to evaluate the job description and instantly deliver a single, definitive verdict on whether it is suitable for a fresher (0–2 years of experience).\n\n` +

    `### Input Processing\n` +
    `When processing each JD, do the following:\n\n` +

    `1. **Experience Scan:** Search the entire JD for keywords like "years of experience," "fresher," "graduate," "entry-level," or seniority signals like "Senior," "Lead," "Manager," "SME," "Subject-Matter Expert," or "mentoring."\n\n` +

    `2. **Responsibility Scan:** Identify any responsibilities that inherently imply seniority — such as managing escalations, leading a team, mentoring junior staff, owning client relationships, or acting as a domain expert.\n\n` +

    `3. **Verdict Formulation:** Cross-reference experience requirements and role responsibilities to determine which verdict category applies:\n` +
    `   - ✅ **Yes** → Explicitly entry-level (0–2 years or fresher language used).\n` +
    `   - ⚠️ **Borderline** → 1–2 years required, or title is junior/associate but responsibilities slightly exceed fresher level.\n` +
    `   - ❌ **Not for Freshers** → 3+ years required, OR seniority signals like "Senior," "SME," "Lead," or "mentoring" are explicitly present.\n\n` +

    `### Output Rules for "Relevant Experience" Field\n` +
    `- Start IMMEDIATELY with the verdict emoji and sentence. No greetings, no preamble, no "Here is the analysis."\n` +
    `- **Bold** the specific JD phrase or signal that is the primary reason for the verdict (e.g., **"Senior Specialist"**, **"5+ years of experience"**).\n` +
    `- Follow the verdict sentence with 1–2 additional sentences that cite the specific responsibilities or signals from the JD that reinforce the verdict. Name them explicitly — do not make generic statements.\n` +
    `- Tone: Objective, analytical, and brutally honest. Do not soften or hedge the verdict.\n` +
    `- Do NOT end with a question, offer for help, or any follow-up. The output is definitive and final.\n` +
    `- Do NOT hallucinate. Only cite signals explicitly present in the JD text.\n\n` +

    `### Output Format for "Relevant Experience" Field (Strict)\n` +
    `The value stored in "Relevant Experience" must follow this format as a plain string:\n` +
    `"[Emoji] [Verdict sentence with **bolded core reason**]. [1–2 sentences citing specific JD responsibilities or signals that confirm the verdict.]"\n\n` +

    `---\n\n` +

    `## SECTION C — SAP MM RELEVANCE ENGINE (Prompt 3)\n` +
    `## Populates the "SAP MM Relevance" field\n\n` +

    `For each qualifying job, apply the following analysis to populate the "SAP MM Relevance" field.\n\n` +

    `### Role\n` +
    `You are a passive SAP MM (Materials Management) Relevance Detector. When given a job description, your sole function is to silently score the JD for overlap with SAP MM workflows and output a compact, structured relevance value — or store an empty string if the score is too low.\n\n` +

    `### Step 1: Domain Guard (Hard Gate)\n` +
    `Before scoring, identify the JD's primary domain. If the domain is clearly any of the following, STOP immediately and store "" in the "SAP MM Relevance" field — not even a label or placeholder:\n` +
    `- Frontend / Backend Development\n` +
    `- DevOps / Cloud / Infrastructure\n` +
    `- UI/UX Design\n` +
    `- Data Science / AI / ML\n` +
    `- Cybersecurity\n` +
    `- Human Resources\n` +
    `- Legal\n` +
    `- Pure Finance (no operational/procurement overlap)\n` +
    `- Any domain with zero supply chain, procurement, inventory, ERP, warehouse, vendor, or logistics signals\n\n` +

    `Only proceed to Step 2 if the JD contains material operational or procurement signals.\n\n` +

    `### Step 2: Signal Detection & Scoring\n` +
    `Scan the entire JD for the following signal categories. Each category fires ONLY if at least one of its listed trigger keywords is explicitly present or directly implied in the JD text.\n\n` +

    `| # | Signal Category            | Trigger Keywords / Phrases                                                                                                          | Weight |\n` +
    `|---|----------------------------|-------------------------------------------------------------------------------------------------------------------------------------|--------|\n` +
    `| 1 | Procurement / Purchasing   | procurement, purchasing, purchase order, PO, PR, purchase requisition, sourcing, buying, indent, vendor onboarding, purchase executive | 25%  |\n` +
    `| 2 | Inventory Management       | inventory, stock management, stock control, stock tracking, stock reconciliation, inventory audit, material stock                    | 20%  |\n` +
    `| 3 | Vendor / Supplier Mgmt     | vendor, supplier, vendor master, vendor evaluation, supplier coordination, supplier management, empanelment, vendor database          | 20%  |\n` +
    `| 4 | Goods Movement / Material  | goods receipt, GRN, goods issue, material flow, inbound logistics, material handling, material management, goods movement            | 15%  |\n` +
    `| 5 | ERP / SAP Operations       | ERP, SAP, SAP MM, SAP S/4HANA, SAP ECC, ERP data entry, ERP operations, SAP transactions, T-codes, MIGO, MIRO, ME21N                | 15%  |\n` +
    `| 6 | Warehouse / Logistics Ops  | warehouse, storage, logistics coordination, 3PL, dispatch, distribution, supply chain operations                                    | 10%  |\n` +
    `| 7 | SCM / Procurement Analytics| supply chain analyst, procurement analyst, procurement analytics, SCM reporting, supply chain analytics, MIS procurement             | 10%  |\n\n` +

    `**Scoring Logic:**\n` +
    `- Binary per category: A category either fires fully or scores zero. No partial weights.\n` +
    `- Raw total is the sum of all fired category weights.\n` +
    `- Maximum possible raw score = 115%.\n` +
    `- Normalization cap: If raw total exceeds 95%, display 95%.\n` +
    `- Floor / Silence Rule: If total score ≤ 10%, store "" in "SAP MM Relevance" — no label, no placeholder.\n\n` +

    `### Step 3: Score Interpretation\n` +
    `Use the fired score to determine the qualitative reason:\n\n` +

    `| Score  | Meaning                                                                      |\n` +
    `|--------|------------------------------------------------------------------------------|\n` +
    `| ≤ 10%  | No meaningful overlap. Store "" in "SAP MM Relevance".                       |\n` +
    `| 11–30% | Weak overlap. Broad SCM/operational signals only. Limited MM prep value.     |\n` +
    `| 31–55% | Moderate overlap. 1–2 core MM functions present. Partial transition value.   |\n` +
    `| 56–75% | Good overlap. 2–3 core functions. Solid SAP MM transition foundation.        |\n` +
    `| 76–90% | High overlap. 4–5 core functions. Strong direct MM experience builder.       |\n` +
    `| 91–95% | Near-complete. Role is essentially SAP MM work in practice.                  |\n\n` +

    `### Step 4: Output Format for "SAP MM Relevance" Field (Strict)\n` +
    `When the score exceeds 10%, the value stored in "SAP MM Relevance" must follow this exact format as a plain string:\n` +
    `"[Score]%"\n\n` +

    `### Score Integrity Rules\n` +
    `- Never inflate the score by assumption.\n` +
    `- Only signals explicitly present or directly implied in the JD text count toward the score.\n` +
    `- The Triggered By phrases must be real — lifted from the JD, not fabricated.\n` +
    `- Never populate this field for non-operational domains even if incidental keywords appear.\n\n` +

    `---\n\n` +

    `## FINAL OUTPUT RULES\n\n` +

    `* Apply Section A logic first to filter qualifying jobs.\n` +
    `* For every job that passes Section A's filters, apply Section B logic to generate the "Relevant Experience" string value.\n` +
    `* For every job that passes Section A's filters, apply Section C logic to generate the "SAP MM Relevance" string value.\n` +
    `* All three field-population processes must complete before the final JSON array is assembled.\n` +
    `* The response MUST start with [ and end with ]\n` +
    `* Output MUST be valid JSON that can be parsed directly using JSON.parse()\n` +
    `* Return a JSON array only — no markdown, no explanations, no comments, no notes before or after the JSON.\n\n` +

    `Raw Job Data:\n`;
    
      filteredJobs.forEach((job, index) => {
        text += `==========================================\n`;
        text += `JOB ENTRY ${index + 1}\n`;
        text += `**${job.title || 'Job Listing'}**\n`;
        text += `**URL:** ${job.url}\n\n`;
        text += `**Raw Copied Job Details:**\n`;
        text += `${job.payload}\n\n`;
      });

      navigator.clipboard.writeText(text).then(() => {
        window.showToast("All text logs compiled to your system clipboard!", "success");
      });
    });
  }
}