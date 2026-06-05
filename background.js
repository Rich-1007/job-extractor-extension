importScripts('utils.js');

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get({ savedJobs: [], posterHistory: [] }, (res) => {
    // Verifies core storage arrays are initialized safely without bloating memory
    if (!res.savedJobs) chrome.storage.local.set({ savedJobs: [] });
  });
});

// Central messaging pipeline orchestrator
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Floating action widget state relay loop
  if (request.action === "relayToggleWidget") {
    chrome.tabs.query({ url: ["http://*/*", "https://*/*"] }, (tabs) => {
      tabs.forEach(tab => {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { action: "toggleWidget", enabled: request.enabled }, () => {
            void chrome.runtime.lastError; // Cleanly suppress empty callback frame warnings
          });
        }
      });
      sendResponse({ success: true });
    });
    return true;
  }
});