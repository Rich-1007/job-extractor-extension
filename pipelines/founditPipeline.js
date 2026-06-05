window.extractFoundit = function() {
    let output = '---\"\n';
    const titleNode = document.querySelector('h1');
    const title = titleNode ? titleNode.innerText.trim() : '';
    const companyNode = titleNode?.parentElement?.nextElementSibling?.querySelector('a') || document.querySelector('a[href*="-jobs-career"]');
    const company = companyNode ? companyNode.innerText.trim() : '';
    output += `${title}${company}\n`;

    const locNode = document.querySelector('#jdPageHeader a[title^="Jobs in"]');
    const loc = locNode ? locNode.innerText.trim() : '';
    output += `${loc}\n\n`;

    const expNode = Array.from(document.querySelectorAll('#jdPageHeader span')).find(s => 
        s.innerText.toLowerCase().includes('fresher') || s.innerText.toLowerCase().includes('yr') || s.innerText.toLowerCase().includes('year')
    );
    const experience = expNode ? expNode.innerText.trim() : '';
    if (experience) output += `${experience}\n`;
    output += `---------------------\n`;

    const jdDiv = document.querySelector('#jobDescription');
    if (jdDiv) {
        let clone = jdDiv.cloneNode(true);
        let jdContent = clone.innerHTML;
        jdContent = jdContent.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<li>/gi, '\n* ').replace(/<\/li>/gi, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
        output += jdContent.replace(/\n{3,}/g, '\n\n').trim() + '\n';
    }

    const moreInfoH2 = Array.from(document.querySelectorAll('h2')).find(h => h.innerText.includes('More Info'));
    if (moreInfoH2 && moreInfoH2.parentElement) {
        output += `More Info\n`;
        moreInfoH2.parentElement.querySelectorAll('.flex.text-sm').forEach(row => {
            const label = row.querySelector('.text-content-primary:first-child')?.innerText.trim() || '';
            const val = row.querySelector('.text-content-secondary')?.innerText.trim() || '';
            if (label && val) output += `${label}\n${val}\n`;
        });
    }

    const skillH2 = Array.from(document.querySelectorAll('h2')).find(h => h.innerText.includes('Key Skills'));
    if (skillH2 && skillH2.parentElement) {
        output += `Key Skills\n\n`;
        const skillsDiv = skillH2.nextElementSibling;
        if (skillsDiv) {
            const skillTags = Array.from(skillsDiv.querySelectorAll('a')).map(a => a.innerText.trim());
            output += skillTags.join('\n') + '\n';
        }
    }
    output += '\n\"---';
    return output;
};