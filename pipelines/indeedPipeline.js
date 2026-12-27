// window.extractIndeed = function() {
//     let output = '---\"\n';
//     const title = document.querySelector('.jobsearch-JobInfoHeader-title')?.innerText.trim() || '';
//     const company = document.querySelector('[data-testid="inlineHeader-companyName"]')?.innerText.trim() || '';
//     const loc = document.querySelector('[data-testid="inlineHeader-companyLocation"]')?.innerText.trim() || '';
    
//     if (title) output += `${title}\n`;
//     if (company) output += `${company}\n`;
//     if (loc) output += `${loc}\n`;
    
//     output += `\n------------------------------------------------\n\n`;

//     const jobDetails = document.getElementById('jobDetailsSection');
//     if (jobDetails) {
//         let clone = jobDetails.cloneNode(true);
//         clone.querySelectorAll('svg, button').forEach(e => e.remove());
//         output += clone.innerText.trim().replace(/\n{3,}/g, '\n\n') + '\n&nbsp;\n';
//     }

//     const jobLoc = document.getElementById('jobLocationSectionWrapper');
//     if (jobLoc) {
//         let clone = jobLoc.cloneNode(true);
//         clone.querySelectorAll('svg, button').forEach(e => e.remove());
//         output += clone.innerText.trim().replace(/\n{3,}/g, '\n\n') + '\n&nbsp;\n';
//     }

//     const descTitle = document.getElementById('jobDescriptionTitle');
//     if (descTitle) output += descTitle.innerText.trim() + '\n';

//     const descText = document.getElementById('jobDescriptionText');
//     if (descText) output += descText.innerText.trim().replace(/\n{3,}/g, '\n\n') + '\n';

//     output += '\"---';
//     return output;
// };

// window.resolveIndeedLink = function() {
//     let jkMatch = null;
//     const urlParams = new URLSearchParams(window.location.search);
//     if (urlParams.has('vjk')) jkMatch = urlParams.get('vjk');
//     else if (urlParams.has('jk')) jkMatch = urlParams.get('jk');
    
//     if (!jkMatch) {
//         const activeLinks = document.querySelectorAll('.jobsearch-JobComponent a[href*="jk="], #viewJobButtonLinkContainer a[href*="jk="], .jobsearch-JobInfoHeader-title-container a[href*="jk="]');
//         for (let el of activeLinks) {
//             const href = el.getAttribute('href') || '';
//             const m = href.match(/jk=([a-f0-9]{16})/i);
//             if (m) { jkMatch = m[1]; break; }
//         }
//     }
//     if (!jkMatch) {
//         const stateMatch = document.documentElement.innerHTML.match(/"jobKey"\s*:\s*"([a-f0-9]{16})"/i);
//         if (stateMatch) jkMatch = stateMatch[1];
//     }
//     return jkMatch ? `https://in.indeed.com/viewjob?jk=${jkMatch}` : window.location.href.split('?')[0];
// };






window.extractIndeed = function() {
    let output = '---"\n';
    const root = document.querySelector('[data-testid="viewjob-main-content"]') || document;

    const title = root.querySelector('[data-testid="vj-job-title"]')?.innerText.trim() || '';
    const company = root.querySelector('[data-testid="vj-company-name"]')?.innerText.trim() || '';

    // Location is the sibling text block next to the company name container
    const metadata = root.querySelector('[data-testid="company-info-metadata"]');
    let loc = '';
    if (metadata) {
        const companyWrapper = metadata.querySelector('[data-testid="vj-company-name"]')?.parentElement;
        loc = companyWrapper?.nextElementSibling?.innerText.trim() || '';
    }

    if (title) output += `${title}\n`;
    if (company) output += `${company}\n`;
    if (loc) output += `${loc}\n`;

    output += `\n------------------------------------------------\n\n`;

    const jobDetails = root.querySelector('[data-testid="structured-job-summary"]');
    if (jobDetails) {
        let clone = jobDetails.cloneNode(true);
        clone.querySelectorAll('svg, button').forEach(e => e.remove());
        output += clone.innerText.trim().replace(/\n{3,}/g, '\n\n') + '\n&nbsp;\n';
    }

    const descTitle = root.querySelector('[data-testid="vj-job-description-heading"]');
    if (descTitle) output += descTitle.innerText.trim() + '\n';

    const descText = root.querySelector('.react-native-html-content, .simple-job-description-html');
    if (descText) {
        let clone = descText.cloneNode(true);
        // Remove embedded <style> tags so CSS doesn't leak into the scraped text
        clone.querySelectorAll('style, script, svg, button').forEach(e => e.remove());
        output += clone.innerText.trim().replace(/\n{3,}/g, '\n\n') + '\n';
    }

    output += '"---';
    return output;
};

window.resolveIndeedLink = function() {
    let jkMatch = null;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('vjk')) jkMatch = urlParams.get('vjk');
    else if (urlParams.has('jk')) jkMatch = urlParams.get('jk');

    if (!jkMatch) {
        const root = document.querySelector('[data-testid="viewjob-main-content"]') || document;
        const activeLinks = root.querySelectorAll('[data-testid="viewjob-apply"][href*="jk="], a[href*="jk="]');
        for (let el of activeLinks) {
            const href = el.getAttribute('href') || '';
            const m = href.match(/jk=([a-f0-9]{16})/i);
            if (m) { jkMatch = m[1]; break; }
        }
    }
    if (!jkMatch) {
        const stateMatch = document.documentElement.innerHTML.match(/"jobKey"\s*:\s*"([a-f0-9]{16})"/i);
        if (stateMatch) jkMatch = stateMatch[1];
    }
    return jkMatch ? `https://in.indeed.com/viewjob?jk=${jkMatch}` : window.location.href.split('?')[0];
};
