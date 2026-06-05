export class Navbar {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  updateTitle(titleText) {
    this.container.innerHTML = `
      <header style="display: flex; justify-content: space-between; align-items: center; background-color: var(--bg-sidebar); border-bottom: 1px solid var(--border-color); padding: 16px 24px;">
        <div style="font-size: 16px; font-weight: 700; color: white;">${titleText}</div>
        <div style="font-size: 12px; color: var(--text-muted); font-weight: 500;">SaaS Workspace Active</div>
      </header>
    `;
  }
}