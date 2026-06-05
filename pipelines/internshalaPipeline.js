window.extractInternshala = function() {
    let output = '---\"\n';
    const title = document.querySelector('.profile')?.innerText.trim() || '';
    const companyNode = document.querySelector('.company_name a') || document.querySelector('.company_name');
    const company = companyNode ? companyNode.innerText.trim() : '';
    const locNode = document.querySelector('#location_names a') || document.querySelector('#location_names span');
    const loc = locNode ? locNode.innerText.trim().replace(/\n/g, '') : '';
    output += `${title}\n${company}\n${loc}\n`;

    const detailsContainer = document.querySelector('.internship_details');
    if (detailsContainer) {
        let clone = detailsContainer.cloneNode(true);
        clone.querySelectorAll('.about_company_text_container, .website_link, .activity_section, .buttons_container, .modal, script, style, .signup_reinforcement_container, .dropdown-menu-container').forEach(n => n.remove());
        clone.querySelectorAll('h2.section_heading').forEach(h => {
            if (h.innerText.toLowerCase().startsWith('about ') && !h.innerText.toLowerCase().includes('internship')) h.remove();
        });
        clone.querySelectorAll('.round_tabs, .training_link_tag').forEach(n => n.textContent = `\n${n.textContent.trim()}`);
        let bodyText = clone.innerText.trim().replace(/\n{3,}/g, '\n\n');
        output += bodyText + '\n';
    }
    output += '\"---';
    return output;
};