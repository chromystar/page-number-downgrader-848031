// Background script for Page Updater extension
// Manages extension lifecycle and storage

// Initialize extension when installed
chrome.runtime.onInstalled.addListener(function(details) {
    console.log('Page Updater extension installed/updated');
    
    // Set default enabled state
    chrome.storage.sync.set({ enabled: true }, function() {
        console.log('Extension enabled by default');
    });
    
    // Show welcome notification on first install
    if (details.reason === 'install') {
        console.log('Page Updater extension installed for the first time');
    } else if (details.reason === 'update') {
        console.log('Page Updater extension updated to version', chrome.runtime.getManifest().version);
    }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(function() {
    console.log('Page Updater extension started');
});

// Listen for tab updates to potentially refresh content script
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
    // Only act when the page has finished loading
    if (changeInfo.status === 'complete' && tab.url) {
        try {
            const url = new URL(tab.url);
            
            // Check if this is our target domain
            if (url.hostname === '2763pages.on.websim.com') {
                console.log('Target domain detected:', tab.url);
                
                // Get current enabled state and send to content script
                chrome.storage.sync.get(['enabled'], function(result) {
                    const isEnabled = result.enabled !== false;
                    
                    // Small delay to ensure content script is loaded
                    setTimeout(() => {
                        chrome.tabs.sendMessage(tabId, {
                            action: 'toggleEnabled',
                            enabled: isEnabled
                        }).catch(error => {
                            // Content script might not be ready yet, which is fine
                            console.log('Could not send initial state to content script:', error.message);
                        });
                    }, 100);
                });
            }
        } catch (error) {
            // Invalid URL, ignore
            console.log('Invalid URL detected:', tab.url);
        }
    }
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
    if (message.action === 'getStatus') {
        // Return current enabled status
        chrome.storage.sync.get(['enabled'], function(result) {
            sendResponse({ enabled: result.enabled !== false });
        });
        return true; // Indicates we will send a response asynchronously
    }
});

// Handle storage changes to keep all components in sync
chrome.storage.onChanged.addListener(function(changes, namespace) {
    if (namespace === 'sync' && changes.enabled) {
        const newValue = changes.enabled.newValue;
        console.log('Extension enabled state changed to:', newValue);
        
        // Notify all content scripts about the change
        chrome.tabs.query({}, function(tabs) {
            tabs.forEach(function(tab) {
                if (tab.url && tab.url.includes('2763pages.on.websim.com')) {
                    chrome.tabs.sendMessage(tab.id, {
                        action: 'toggleEnabled',
                        enabled: newValue
                    }).catch(error => {
                        // Some tabs might not have the content script loaded
                        console.log('Could not notify tab:', tab.id, error.message);
                    });
                }
            });
        });
    }
});

console.log('Page Updater background script loaded');