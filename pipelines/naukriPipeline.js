window.extractNaukri = function() {
    let output = '---\"\n';
    const title = document.querySelector('h1')?.innerText.trim() || '';
    const company = document.querySelector('.styles_jd-header-comp-name__MvqAI a')?.innerText.trim() || '';
    const exp = document.querySelector('.styles_jhc__exp__k_giM span')?.innerText.trim() || '';
    const salary = document.querySelector('.styles_jhc__salary__jdfEC span')?.innerText.trim() || '';
    const loc = document.querySelector('.styles_jhc__location__W_pVs a')?.innerText.trim() || '';

    if (title) output += `${title}\n`;
    if (company) output += `${company}\n`;
    if (exp) output += `${exp}\n`;
    if (salary) output += `${salary}\n`;
    if (loc) output += `${loc}\n`;
    output += `-------------------------\n`;

    const jdContainer = document.querySelector('.styles_JDC__dang-inner-html__h0K4t');
    if (jdContainer) {
        output += `Job description\n\n\n`;
        let jdHtml = jdContainer.innerHTML.replace(/<br\s*\/?>/gi, '\n\n').replace(/<li>/gi, '\n').replace(/<\/li>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
        output += jdHtml.replace(/\n{3,}/g, '\n\n').trim() + '\n';
    }

    const detailsContainer = document.querySelector('.styles_other-details__oEN4O');
    if (detailsContainer) {
        detailsContainer.querySelectorAll('.styles_details__Y424J').forEach(row => {
            const label = row.querySelector('label')?.innerText.trim() || '';
            let val = row.querySelector('span')?.innerText.trim() || '';
            if (val.endsWith(',')) val = val.slice(0, -1);
            if (label && val) output += `${label} ${val}\n`;
        });
    }

    const eduContainer = document.querySelector('.styles_education__KXFkO');
    if (eduContainer) {
        output += `Education\n`;
        eduContainer.querySelectorAll('.styles_details__Y424J').forEach(row => {
            const label = row.querySelector('label')?.innerText.trim() || '';
            const val = row.querySelector('span')?.innerText.trim() || '';
            if (label && val) output += `${label} ${val}\n`;
        });
    }

    const skillsContainer = document.querySelector('.styles_key-skill__GIPn_');
    if (skillsContainer) {
        output += `Key Skills\n`;
        const skillsDiv = skillsContainer.querySelector('div:not(.styles_heading__veHpg)');
        if (skillsDiv) output += skillsDiv.innerText.replace(/\n/g, '') + '\n';
    }

    output += '\"---';
    return output;
};