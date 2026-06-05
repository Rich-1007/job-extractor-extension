const LI_NOISE_PHRASES = ['promoted', 'suggested', 'people also viewed', 'add to your feed', 'follow', 'linkedin news', 'linkedin learning'];

window.isLinkedInNoise = function(text) {
    const lower = text.toLowerCase().trim();
    if (lower.length < 100) return true;
    return LI_NOISE_PHRASES.some(phrase => lower.startsWith(phrase));
};

window.cleanHashtagSpam = function(text) {
    return text.split('\n').map(line => {
        const hashtags = line.match(/#[a-zA-Z0-9_\u00C0-\u00FF]+/g);
        if (hashtags && hashtags.length > 2) {
            let cleanedLine = line.replace(/#[a-zA-Z0-9_\u00C0-\u00FF]+/g, '');
            return cleanedLine.replace(/\s+/g, ' ').trim();
        }
        return line;
    }).filter(line => line.length > 0 || line === '').join('\n');
};

window.resolveLinkedInProfileActivityLink = function(container) {
    const allLinks = container.querySelectorAll('a[href*="/in/"]');
    for (const link of allLinks) {
        const href = link.getAttribute('href') || '';
        if (href.includes('/search/') || href.includes('/company/') || href.includes('/jobs/') || href.includes('/groups/')) continue;
        const profileMatch = href.match(/\/in\/([a-zA-Z0-9\-_%]+)\/?/);
        if (profileMatch) return `https://www.linkedin.com/in/${profileMatch[1]}/recent-activity/all/`;
    }
    return 'https://www.linkedin.com/feed/';
};

window.getLinkedInScrollTarget = function() {
    const candidates = ['.scaffold-layout__main', '.scaffold-finite-scroll', 'div[class*="scaffold-finite-scroll"]', 'div[class*="feed-container"]', 'main', 'div[role="main"]'];
    for (const selector of candidates) {
        const el = document.querySelector(selector);
        if (el) {
            const isScrollable = el.scrollHeight > el.clientHeight;
            const hasOverflow = ['auto', 'scroll'].includes(getComputedStyle(el).overflowY);
            if (isScrollable && hasOverflow) return el;
        }
    }
    if (document.body.scrollHeight > document.body.clientHeight) return document.body;
    return window;
};

window.extractLinkedInJobDetails = function() {
    let output = '---\"\n';
    let headerText = "";
    const compEl = document.querySelector('a[href*="/company/"]');
    if (compEl) headerText += compEl.innerText.trim() + '\n\n';
    const titleEl = document.querySelector('h1, h2[class*="title"], p[class*="title"]');
    if (titleEl) headerText += titleEl.innerText.trim() + '\n\n';
    
    document.querySelectorAll('p, span').forEach(el => {
        const txt = el.innerText.trim();
        if (txt.includes('·') && (txt.includes('ago') || txt.includes('day') || txt.includes('month') || txt.includes('week'))) {
            if (!headerText.includes(txt)) headerText += txt + '\n\n';
        }
    });

    const targetBadges = ['Responses managed off LinkedIn', 'Full-time', 'Part-time', 'Contract', 'Apply', 'Save', 'missing some required qualifications'];
    document.querySelectorAll('p, span, button, a').forEach(el => {
        const txt = el.innerText.trim();
        targetBadges.forEach(badge => {
            if (txt.includes(badge) && !headerText.includes(txt) && txt.length < 120) headerText += txt + '\n\n';
        });
    });

    output += headerText.trim() + '\n\n';

    const aboutJobContainer = document.querySelector('div[componentkey*="AboutTheJob"]') || document.querySelector('.jobs-description-content');
    if (aboutJobContainer) {
        let jobClone = aboutJobContainer.cloneNode(true);
        jobClone.querySelectorAll('script, style, svg, button').forEach(e => e.remove());
        jobClone.querySelectorAll('li').forEach(li => { li.textContent = `\n${li.textContent.trim()}`; });
        output += jobClone.innerText.trim() + '\n\n';
    }

    const aboutCompanyContainer = document.querySelector('div[componentkey*="AboutTheCompany"]') || document.querySelector('.jobs-company-insights');
    if (aboutCompanyContainer) {
        let compClone = aboutCompanyContainer.cloneNode(true);
        compClone.querySelectorAll('p').forEach(p => { if (p.innerText.trim().length > 120) p.remove(); });
        compClone.querySelectorAll('a, button').forEach(el => {
            const txt = el.innerText.toLowerCase();
            if (txt.includes('show more') || txt.includes('view') || txt.includes('website')) el.remove();
        });
        compClone.querySelectorAll('script, style, svg').forEach(e => e.remove());
        output += compClone.innerText.trim() + '\n';
    }
    output += '\"---';
    return output.replace(/\n{3,}/g, '\n\n');
};

window.resolveLinkedInJobLink = function() {
    let currentUrl = window.location.href;
    let addressMatch = currentUrl.match(/\/jobs\/view\/(\d+)/i) || currentUrl.match(/currentJobId=(\d+)/i);
    if (addressMatch) return `https://www.linkedin.com/jobs/view/${addressMatch[1]}/`;
    const viewJobLinks = document.querySelectorAll('a[href*="/jobs/view/"], a[href*="currentJobId="]');
    for (const link of viewJobLinks) {
        const href = link.getAttribute('href') || '';
        const IDMatch = href.match(/\/jobs\/view\/(\d+)/i) || href.match(/currentJobId=(\d+)/i);
        if (IDMatch) return `https://www.linkedin.com/jobs/view/${IDMatch[1]}/`;
    }
    return currentUrl.split('?')[0];
};

window.extractLinkedInPosts = function() {
    const extracted = [];
    const feedContainer = document.querySelector('.scaffold-finite-scroll__content, [class*="feed-container"], main[aria-label*="feed"], div[role="main"]');
    const searchScope = feedContainer || document.body;
    const postContainers = searchScope.querySelectorAll('[data-urn*="urn:li:activity"], [data-urn*="urn:li:ugcPost"], [data-urn*="urn:li:share"], [data-id*="urn:li:activity"], [role="listitem"]');

    postContainers.forEach(container => {
        const rawText = container.innerText || '';
        if (!rawText.includes('Feed post') || window.isLinkedInNoise(rawText)) return;
        const cleanPostText = rawText.replace(/\n{3,}/g, '\n\n').trim();
        const lines = cleanPostText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        let posterName = 'LinkedIn User';
        if (lines[0] === 'Feed post' && lines[1]) posterName = lines[1];

        // const activityUrl = window.resolveLinkedInProfileActivityLink(container);
        // const finalCleanText = window.cleanHashtagSpam(cleanPostText);

        // // let output = '---\"\nLINKEDIN POST\nPOSTER: ' + posterName + '\n\n' + finalCleanText + '\n\nPOST LINK: ' + activityUrl + '\n\"---';
        // // extracted.push({ title: `LinkedIn Post by ${posterName}`, url: activityUrl, payload: output, poster: posterName });
        // let output = '---\"\nLINKEDIN POST\nPOSTER: ' + posterName + '\n\n' + finalCleanText + '\n\"---';
        // extracted.push({ title: `LinkedIn Post by ${posterName}`, url: activityUrl, payload: output, poster: posterName });
    


        const activityUrl = window.resolveLinkedInProfileActivityLink(container);
        const finalCleanText = window.cleanHashtagSpam(cleanPostText);

        // Scan for shared job links inside the specific post container card
        const sharedJobEl = container.querySelector('a[href*="/jobs/view/"]');
        let entryTargetUrl = activityUrl; // Fallback Rule: Default URL

        if (sharedJobEl) {
            const rawJobHref = sharedJobEl.getAttribute('href') || '';
            if (rawJobHref) {
                entryTargetUrl = rawJobHref.split('?')[0]; // Capture the clean LinkedIn Job URL
            }
        }

        let output = '---\"\nLINKEDIN POST\nPOSTER: ' + posterName + '\n\n' + finalCleanText + '\n\"---';
        extracted.push({ title: `LinkedIn Post by ${posterName}`, url: entryTargetUrl, payload: output, poster: posterName });

        
    
    });

    if (extracted.length === 0) {
        const rawText = document.body.innerText;
        const chunks = rawText.split(/Feed post/i);
        chunks.forEach((chunk, i) => {
            if (i === 0) return;
            const trimmed = chunk.trim();
            if (window.isLinkedInNoise(trimmed)) return;
            const lines = trimmed.split('\n').filter(l => l.trim().length > 0);
            const posterName = lines[0]?.trim() || 'LinkedIn User';
            const activityUrl = 'https://www.linkedin.com/feed/';
            const cleanedChunk = window.cleanHashtagSpam(trimmed.replace(/\n{3,}/g, '\n\n'));

            // let output = '---\"\nLINKEDIN POST\nPOSTER: ' + posterName + '\n\nFeed post\n' + cleanedChunk + '\n\nPOST LINK: ' + activityUrl + '\n\"---';
            // extracted.push({ title: `LinkedIn Post by ${posterName}`, url: activityUrl, payload: output, poster: posterName });
                let output = '---\"\nLINKEDIN POST\nPOSTER: ' + posterName + '\n\nFeed post\n' + cleanedChunk + activityUrl + '\n\"---';
            extracted.push({ title: `LinkedIn Post by ${posterName}`, url: activityUrl, payload: output, poster: posterName });
  
        });
    }
    return extracted;
};