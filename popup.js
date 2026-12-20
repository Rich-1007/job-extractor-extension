document.addEventListener('DOMContentLoaded', () => {
  updatePopupUI();

  document.getElementById('widgetToggle').addEventListener('change', (e) => {
    const isEnabled = e.target.checked;
    chrome.storage.local.set({ widgetEnabled: isEnabled }, () => {
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          if (tab.id) {
            chrome.tabs.sendMessage(tab.id, { action: "toggleWidget", enabled: isEnabled }).catch(()=>{});
          }
        });
      });
    });
  });

  document.getElementById('openDashboardBtn').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/dashboard.html') });
  });

  document.getElementById('copyAllBtn').addEventListener('click', () => {
    chrome.storage.local.get({ savedJobs: [], includeLinkedin: false }, (result) => {
        if (result.savedJobs.length === 0) {
            showStatus("Queue is completely empty.", false);
            return;
        }

        let filteredJobs = result.savedJobs;

        // Only include LinkedIn posts if checkbox is ON
        if (!result.includeLinkedin) {
            filteredJobs = filteredJobs.filter(job => !job.url.includes('linkedin.com'));
        }

        if (filteredJobs.length === 0) {
            showStatus("No jobs to copy. Enable LinkedIn or add other jobs.", false);
            return;
        }

        const formattedOutput = generateAIFormattedText(filteredJobs);
        navigator.clipboard.writeText(formattedOutput).then(() => {
            showStatus("All data compiled to clipboard!", true);
        }).catch(() => {
            showStatus("Clipboard access denied.", false);
        });
    });
});

  // Custom Inline Confirmation Logic
  const overlay = document.getElementById('confirmOverlay');
  document.getElementById('triggerClearBtn').addEventListener('click', () => {
    overlay.style.display = 'flex';
  });
  
  document.getElementById('cancelClearBtn').addEventListener('click', () => {
    overlay.style.display = 'none';
  });

  document.getElementById('confirmClearBtn').addEventListener('click', () => {
    overlay.style.display = 'none';
    chrome.storage.local.set({ savedJobs: [] }, () => {
      navigator.clipboard.writeText("").then(() => {
        updatePopupUI();
        showStatus("Queue & Clipboard securely wiped!", true);
      }).catch(() => {
        updatePopupUI();
        showStatus("Queue cleared. Clipboard wipe failed.", false);
      });
    });
  });
});

// --- LinkedIn Checkbox: Load saved state ---
const linkedinCheckbox = document.getElementById('includeLinkedin');
if (linkedinCheckbox) {
    chrome.storage.local.get({ includeLinkedin: false }, (result) => {
        linkedinCheckbox.checked = result.includeLinkedin;
    });
    linkedinCheckbox.addEventListener('change', () => {
        chrome.storage.local.set({ includeLinkedin: linkedinCheckbox.checked });
    });
}

function generateAIFormattedText(jobsArray) {
  // let text = `Below is raw job listing data captured from multiple platforms.\n` +
  //   `Analyze every job entry and return ONLY the job openings that satisfy ALL of the following conditions:\n\n` +

  //   `* Experience Required: Less than 1 year (includes fresher, entry-level, no experience required, 0–1 year)\n` +
  //   `* Location: India only (exclude overseas, non-Indian locations, global-only remote roles, and clearly non-Indian jobs)\n` +
  //   `* If the Job Description contains any mandatory requirement, qualification, technology, certification, skill, tool, or responsibility, make sure its most relevant keyword included in the topSkills field. The topSkills list should prioritize mandatory and explicitly required skills before optional or preferred skills whenever possible.\n` +
  //   `* Duplicates: Intelligently detect and remove duplicate job postings, even if wording differs or they originate from different platforms\n` +
  //   `* For each qualifying job, extract and return structured data in the following JSON format:\n\n` +

  //   `{\n` +
  //   `  "jobTitle": "",\n` +
  //   `  "company": "",\n` +
  //   `  "postedBy": "",\n` +
  //   `  "experience": "",\n` +
  //   `  "location": "",\n` +
  //   `  "topSkills": [],\n` +
  //   `  "applyLink": ""\n` +
  //   `}\n\n` +

  //   `Rules:\n\n` +

  //   `* Return a JSON array only\n` +
  //   `* Do not return markdown\n` +
  //   `* Do not return explanations\n` +
  //   `* Do not return comments\n` +
  //   `* Do not return notes before or after the JSON\n` +
  //   `* If a field is unavailable, return an empty string (No Data)\n` +
  //   `* Extract up to Top 7 relevant skills for topSkills\n` +
  //   `* Preserve the original job information as accurately as possible\n` +
  //   `* Normalize duplicate jobs into a single JSON object\n` +
  //   `* The response MUST start with [ and end with ]\n` +
  //   `* Output MUST be valid JSON that can be parsed directly using JSON.parse()\n\n` +

  //   `Return ONLY the final JSON array and absolutely nothing outside the JSON.\n\n` +

  //   `Raw Job Data:\n`;



    let text = `Below is raw job listing data captured from multiple platforms.\n` +
    `Analyze every job entry and return ONLY the job openings that satisfy ALL of the following conditions:\n\n` +

    `* Experience Required: Less than 1 year (includes fresher, entry-level, no experience required, 0–1 year)\n` +
    `* Location: India only (exclude overseas, non-Indian locations, global-only remote roles, and clearly non-Indian jobs)\n` +
    `* If the Job Description contains any mandatory requirement, qualification, technology, certification, skill, tool, or responsibility, make sure its most relevant keyword is included in the topSkills field. The topSkills list should prioritize mandatory and explicitly required skills before optional or preferred skills whenever possible.\n` +
    `* Duplicates: Intelligently detect and remove duplicate job postings, even if wording differs or they originate from different platforms\n` +
    `* Contact-Based Application Filter: Filter out and exclude any job opening whose raw data contains an @gmail.com email address or a mobile/WhatsApp number provided for applying.\n` +
    `* SAP Role Classification: Classify each job strictly by responsibilities, daily tasks, skills, and experience (not just job title) into one of:\n` +
    `  1. SAP End-User (routine screens, POs, GRNs, payments, manual entry; no config/tickets/design)\n` +
    `  2. SAP Analyst / Master Data (live support, tickets/EDI/IDoc variances, master data, reports/dashboards; no vendor negotiation or major builds)\n` +
    `  3. SAP Consultant (Functional) (config, workflows, tax/approval rules, requirements, testing/go-live)\n` +
    `  If none clearly apply, keep the company name without a suffix.\n` +
    `* For each qualifying job, extract and return structured data in the following JSON format:\n\n` +  

    `{\n` +
    `  "jobTitle": "",\n` +
    `  "company": "<Company Name> - <SAP Role if applicable>",\n` +    `  "postedBy": "",\n` +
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
    `* Format "company" as "Company Name - SAP Role" (example: "Acme Corp - SAP End-User"). If no role fits, write only the company name.\n` +


    `---\n\n` +

    `### AUTHORITATIVE applyLink EXTRACTION RULE\n\n` +
`For every JOB ENTRY in the Raw Job Data, identify the exact text:\n\n` +
`Raw Copied Job Details:\n\n` +
`Within that same JOB ENTRY, locate the URL: that appears immediately before Raw Copied Job Details:. The URL associated with this exact URL: is the primary and authoritative URL for that job entry.\n\n` +
`For every qualifying job:\n\n` +
`* Extract the URL from the URL: immediately preceding Raw Copied Job Details: within the same JOB ENTRY.\n` +
`* Use that extracted URL as the value of the "applyLink" field.\n` +
`* This rule overrides any conflicting or less-specific applyLink extraction instruction elsewhere in the MAIN PROMPT.\n` +
`* Do not search inside Raw Copied Job Details: or the copied job description for another URL.\n` +
`* Do not use an application URL, company URL, LinkedIn profile URL, or any other URL found elsewhere in the job details.\n` +
`* The URL must belong to the same JOB ENTRY. Never use a URL from a neighboring job entry.\n` +
`* If the relevant URL: immediately preceding Raw Copied Job Details: is unavailable, return "" for "applyLink" according to the existing missing-data rule.\n\n` +
`Do not change any other field, filtering rule, scoring logic, duplicate-detection logic, or output structure.\n` +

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


    jobsArray.forEach((job, index) => {
      text += `==========================================\n`;
      text += `JOB ENTRY ${index + 1}\n`;
      text += `**${job.title || 'Job Listing'}**\n`;
      text += `**URL:** ${job.url}\n\n`;
      text += `**Raw Copied Job Details:**\n`;
      text += `${job.payload}\n\n`;
    });

    return text;
}

function updatePopupUI() {
  chrome.storage.local.get({ savedJobs: [], widgetEnabled: false }, (result) => {
    document.getElementById('jobCount').innerText = `${result.savedJobs.length} Job${result.savedJobs.length === 1 ? '' : 's'}`;
    document.getElementById('widgetToggle').checked = result.widgetEnabled;
  });
}

function showStatus(msg, isSuccess) {
  const el = document.getElementById('statusMessage');
  el.innerText = msg;
  el.className = isSuccess ? 'status-success' : 'status-error';
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}
