(function() {
    if (window.hasV22EngineLoaded) return;
    window.hasV22EngineLoaded = true;

    const HOSTNAME = window.location.hostname;
    const IS_LINKEDIN = HOSTNAME.includes('linkedin.com');
    let linkedinScrollInterval = null;

    function extractCleanText() {
        return document.body.innerText.replace(/\n{3,}/g, '\n\n').trim();
    }

    // ==========================================
    // DELEGATION ENGINE — Routes to Modular Pipelines
    // ==========================================
    function processAndStoreData() {
        return new Promise((resolve) => {
            let jobsToSave = [];
            const cleanUrl = window.location.href.split('?')[0];
            const pageTitle = document.title.trim();

            if (HOSTNAME.includes('internshala.com')) {
                jobsToSave.push({ title: pageTitle, url: cleanUrl, payload: window.extractInternshala() });
            } else if (HOSTNAME.includes('foundit.in')) {
                jobsToSave.push({ title: pageTitle, url: cleanUrl, payload: window.extractFoundit() });
            } else if (HOSTNAME.includes('naukri.com')) {
                jobsToSave.push({ title: pageTitle, url: cleanUrl, payload: window.extractNaukri() });
            } else if (HOSTNAME.includes('indeed.com')) {
                jobsToSave.push({ title: pageTitle, url: window.resolveIndeedLink(), payload: window.extractIndeed() });
            } else if (IS_LINKEDIN) {
                // Route A: LinkedIn Jobs Page Extraction
                if (window.location.href.includes('/jobs')) {
                    jobsToSave.push({ title: pageTitle, url: window.resolveLinkedInJobLink(), payload: window.extractLinkedInJobDetails() });
                } 
                // Route B: LinkedIn Feed Posts Extraction with Anti-Spam Lookup
                else {
                    chrome.storage.local.get({ posterHistory: [] }, (historyResult) => {
                        let history = historyResult.posterHistory || [];
                        const fourDaysAgo = Date.now() - (4 * 24 * 60 * 60 * 1000);
                        history = history.filter(item => item.timestamp > fourDaysAgo);

                        const liPosts = window.extractLinkedInPosts();
                        let filteredPosts = [];
                        let blockedSpamCount = 0;

                        liPosts.forEach(post => {
                            const name = post.poster || "LinkedIn User";
                            if (name === "LinkedIn User") { filteredPosts.push(post); return; }

                            const dynamicCount = history.filter(item => item.name === name).length;
                            if (dynamicCount >= 3) { blockedSpamCount++; } else {
                                filteredPosts.push(post);
                                history.push({ name: name, timestamp: Date.now() });
                            }
                        });

                        chrome.storage.local.set({ posterHistory: history }, () => {
                            if (filteredPosts.length > 0) {
                                if (blockedSpamCount > 0) showToastNotification(`Filtered out ${blockedSpamCount} repetitive post(s).`, true);
                                saveJobsToQueue(filteredPosts, resolve);
                            } else {
                                if (blockedSpamCount > 0) showToastNotification(`Blocked posts. Reason: Frequency limit reached.`, false);
                                resolve({ success: false });
                            }
                        });
                    });
                    return;
                }
            } else {
                jobsToSave.push({ title: pageTitle, url: cleanUrl, payload: extractCleanText() });
            }

            saveJobsToQueue(jobsToSave, resolve);
        });
    }

    function saveJobsToQueue(jobsToSave, resolve) {
        chrome.storage.local.get({ savedJobs: [] }, (result) => {
            let currentQueue = result.savedJobs || [];
            let addedCount = 0;

            jobsToSave.forEach(newJob => {
                const isDuplicate = currentQueue.some(j => j.payload.substring(0, 120) === newJob.payload.substring(0, 120));
                if (!isDuplicate) { currentQueue.push(newJob); addedCount++; }
            });

            if (addedCount === 0) {
                showToastNotification('All visible items are duplicates — nothing added.', false);
                resolve({ success: false });
            } else {
                chrome.storage.local.set({ savedJobs: currentQueue }, () => {
                    showToastNotification(`✅ Saved ${addedCount} item(s)! Total: ${currentQueue.length}`, true);
                    resolve({ success: true });
                });
            }
        });
    }

    function showToastNotification(text, isSuccess) {
        let container = document.getElementById('extractor-toast-notice');
        if (!container) {
            container = document.createElement('div');
            container.id = 'extractor-toast-notice';
            Object.assign(container.style, {
                position: 'fixed', bottom: '30px', left: '30px', padding: '12px 20px', borderRadius: '8px',
                color: '#fff', fontSize: '13px', fontWeight: 'bold', zIndex: '2147483647', transition: 'opacity 0.3s ease',
                opacity: '0', pointerEvents: 'none', fontFamily: 'Arial, sans-serif', boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            });
            document.body.appendChild(container);
        }
        container.style.backgroundColor = isSuccess ? '#0ea5e9' : '#ef4444';
        container.innerText = text;
        container.style.opacity = '1';
        setTimeout(() => { container.style.opacity = '0'; }, 4000);
    }

    function manageFloatingWidget(enable) {
        let existingContainer = document.getElementById('extractor-floating-container');
        if (!enable) {
            if (existingContainer) existingContainer.remove();
            if (linkedinScrollInterval) { clearInterval(linkedinScrollInterval); linkedinScrollInterval = null; }
            return;
        }
        if (existingContainer) return;

        const isSupported = ['foundit.in', 'naukri.com', 'internshala.com', 'indeed.com', 'linkedin.com'].some(p => HOSTNAME.includes(p));
        if (!isSupported) return;

        const container = document.createElement('div');
        container.id = 'extractor-floating-container';
        Object.assign(container.style, {
            position: 'fixed', right: '0px', top: '50%', transform: 'translateY(-50%)', zIndex: '2147483646',
            display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f8fafc', padding: '10px',
            borderRadius: '8px 0 0 8px', boxShadow: '-2px 4px 10px rgba(0,0,0,0.2)', border: '1px solid #cbd5e1'
        });

        if (IS_LINKEDIN && !window.location.href.startsWith('https://www.linkedin.com/jobs')) {
            const scrollBtn = document.createElement('button');
            scrollBtn.innerText = 'Auto-Scroll: OFF';
            Object.assign(scrollBtn.style, { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' });

            const speedLabel = document.createElement('label');
            speedLabel.innerText = 'Speed:';
            speedLabel.style.fontSize = '10px'; speedLabel.style.fontWeight = 'bold';

            const speedSlider = document.createElement('input');
            speedSlider.type = 'range'; speedSlider.min = '10'; speedSlider.max = '150'; speedSlider.value = '50'; speedSlider.style.width = '100%';

            scrollBtn.addEventListener('click', () => {
                if (linkedinScrollInterval) {
                    clearInterval(linkedinScrollInterval); linkedinScrollInterval = null;
                    scrollBtn.style.backgroundColor = '#ef4444'; scrollBtn.innerText = 'Auto-Scroll: OFF';
                } else {
                    scrollBtn.style.backgroundColor = '#0a66c2'; scrollBtn.innerText = 'Auto-Scroll: ON';
                    linkedinScrollInterval = setInterval(() => {
                        if (Math.random() < 0.10) return;
                        const baseSpeed = parseInt(speedSlider.value);
                        const actualSpeed = Math.max(2, Math.round(baseSpeed + ((Math.random() - 0.5) * 0.8 * baseSpeed)));
                        const scrollTarget = window.getLinkedInScrollTarget();
                        if (scrollTarget === window) window.scrollBy(0, actualSpeed); else scrollTarget.scrollTop += actualSpeed;
                    }, 100);
                }
            });
            container.appendChild(scrollBtn); container.appendChild(speedLabel); container.appendChild(speedSlider);
        }

        const captureBtn = document.createElement('button');
        captureBtn.innerText = '＋ Capture JD';
        Object.assign(captureBtn.style, { backgroundColor: '#0ea5e9', color: '#fff', border: 'none', padding: '14px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' });

        captureBtn.addEventListener('click', () => {
            if (linkedinScrollInterval) {
                clearInterval(linkedinScrollInterval); linkedinScrollInterval = null;
                const btn = document.querySelector('#extractor-floating-container button');
                if (btn) { btn.style.backgroundColor = '#ef4444'; btn.innerText = 'Auto-Scroll: OFF'; }
            }
            captureBtn.disabled = true; captureBtn.innerText = 'Processing...';
            processAndStoreData().then(() => { captureBtn.disabled = false; captureBtn.innerText = '＋ Capture JD'; });
        });

        // 20-Minute Safety Self-Destruct Timer
        setTimeout(() => {
            const activeContainer = document.getElementById('extractor-floating-container');
            if (activeContainer) {
                activeContainer.remove();
                if (linkedinScrollInterval) { clearInterval(linkedinScrollInterval); linkedinScrollInterval = null; }
                showToastNotification('Widget closed automatically after 20 minutes for safety.', false);
            }
        }, 20 * 60 * 1000);

        container.appendChild(captureBtn);
        document.body.appendChild(container);
    }

//     chrome.storage.local.get({ widgetEnabled: false }, (result) => { manageFloatingWidget(result.widgetEnabled); });
//     chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
//         if (request.action === 'toggleWidget') { manageFloatingWidget(request.enabled); sendResponse({ success: true }); }
//     });
// })();

chrome.storage.local.get({ widgetEnabled: false }, (result) => { manageFloatingWidget(result.widgetEnabled); });
    
    // Global Keyboard Shortcut Listener for Ctrl + Q
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key.toLowerCase() === 'q') {
            const buttons = Array.from(document.querySelectorAll('#extractor-floating-container button'));
            const captureBtn = buttons.find(btn => btn.innerText.includes('Capture JD'));
            
            if (captureBtn && !captureBtn.disabled) {
                e.preventDefault(); // Prevents default browser shortcut behaviors
                captureBtn.click(); // Reuses your processing, UI text state updates, and duplicate pipelines
            }
        }
    });

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'toggleWidget') { manageFloatingWidget(request.enabled); sendResponse({ success: true }); }
    });
})();