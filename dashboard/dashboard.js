import { Sidebar } from './components/Sidebar.js';
import { Navbar } from './components/Navbar.js';
import { RawJobsPage } from './pages/RawJobsPage.js';
import { JobTrackerPage } from './pages/JobTrackerPage.js';
import { LinkedInSpammersPage } from './pages/LinkedInSpammersPage.js';

class App {
  constructor() {
    this.navbar = new Navbar('navbar-container');
    this.pageContainer = document.getElementById('page-container');
    
    // Lazy-initialize page component instances
    this.pages = {
      'raw-jobs': { title: 'Raw Captured Entries', instance: new RawJobsPage() },
      'job-tracker': { title: 'Interactive Job Tracker', instance: new JobTrackerPage() },
      'linkedin-spammers': { title: 'Spam Mitigation Center', instance: new LinkedInSpammersPage() }
    };

    this.sidebar = new Sidebar('sidebar-container', (tabId) => this.navigateTo(tabId));
  }

  init() {
    this.sidebar.render();
    this.navigateTo('raw-jobs'); // Default route loading page initialization
  }

  navigateTo(tabId) {
    const route = this.pages[tabId];
    if (route) {
      this.navbar.updateTitle(route.title);
      route.instance.render(this.pageContainer);
    }
  }
}

// Instantiate and secure runtime lifecycle loop initialization
const app = new App();
app.init();

// ==========================================
// GLOBAL NOTIFICATION & CONFIRMATION MECHANICS
// ==========================================
window.showToast = function(message, type = 'success') {
  const container = document.getElementById('global-toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `custom-toast toast-${type}`;
  toast.innerHTML = `<span>${message}</span><span style="cursor:pointer;opacity:0.7;margin-left:8px;" class="toast-close-x">✕</span>`;

  toast.querySelector('.toast-close-x').addEventListener('click', () => {
    toast.classList.add('toast-fade-out');
    setTimeout(() => { toast.remove(); }, 2500);
  });

  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('toast-fade-out');
      setTimeout(() => { toast.remove(); }, 2500);
    }
  }, 4000);
};

window.showConfirmModal = function(message, onConfirmCallback) {
  const modal = document.getElementById('global-confirm-modal');
  const msgEl = document.getElementById('global-modal-message');
  const cancelBtn = document.getElementById('global-modal-cancel');
  const submitBtn = document.getElementById('global-modal-submit');
  
  if (!modal || !msgEl) return;

  msgEl.innerText = message;
  modal.style.display = 'flex';

  const cleanupListeners = () => {
    modal.style.display = 'none';
    const freshCancel = cancelBtn.cloneNode(true);
    const freshSubmit = submitBtn.cloneNode(true);
    cancelBtn.parentNode.replaceChild(freshCancel, cancelBtn);
    submitBtn.parentNode.replaceChild(freshSubmit, submitBtn);
  };

  document.getElementById('global-modal-cancel').addEventListener('click', () => {
    cleanupListeners();
  });

  document.getElementById('global-modal-submit').addEventListener('click', () => {
    cleanupListeners();
    onConfirmCallback();
  });
};