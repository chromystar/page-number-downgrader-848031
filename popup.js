// Popup script for Page Updater extension
// Handles the toggle functionality and status display

document.addEventListener('DOMContentLoaded', async function() {
    const statusDiv = document.getElementById('status');
    const statusText = document.getElementById('statusText');
    const statusDescription = document.getElementById('statusDescription');
    const toggleButton = document.getElementById('toggleButton');
    
    let isEnabled = true;
    
    // Get current enabled status from storage
    async function getCurrentStatus() {
        try {
            const result = await chrome.storage.sync.get(['enabled']);
            return result.enabled !== false; // Default to true
        } catch (error) {
            console.error('Error getting status:', error);
            return true;
        }
    }
    
    // Update UI based on current status
    function updateUI(enabled) {
        isEnabled = enabled;
        
        if (enabled) {
            statusDiv.className = 'status enabled';
            statusText.textContent = 'Extension Active';
            statusDescription.textContent = 'Automatically replacing 2763 → 2762';
            toggleButton.textContent = 'Disable';
            toggleButton.className = 'toggle-button';
        } else {
            statusDiv.className = 'status disabled';
            statusText.textContent = 'Extension Disabled';
            statusDescription.textContent = 'Click enable to start replacing text';
            toggleButton.textContent = 'Enable';
            toggleButton.className = 'toggle-button disabled';
        }
    }
    
    // Toggle extension state
    async function toggleExtension() {
        const newState = !isEnabled;
        
        try {
            // Save to storage
            await chrome.storage.sync.set({ enabled: newState });
            
            // Update UI
            updateUI(newState);
            
            // Send message to content script on current tab
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tabs[0]) {
                try {
                    await chrome.tabs.sendMessage(tabs[0].id, {
                        action: 'toggleEnabled',
                        enabled: newState
                    });
                } catch (error) {
                    // Content script might not be loaded on this tab
                    console.log('Could not send message to content script:', error.message);
                }
            }
            
        } catch (error) {
            console.error('Error toggling extension:', error);
            
            // Revert UI if there was an error
            updateUI(isEnabled);
        }
    }
    
    // Check if we're on the target domain
    async function checkCurrentDomain() {
        try {
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tabs[0]) {
                const url = new URL(tabs[0].url);
                const isTargetDomain = url.hostname === '2763pages.on.websim.com';
                
                if (!isTargetDomain) {
                    const domainInfo = document.querySelector('.domain-info');
                    domainInfo.innerHTML = `
                        <strong>Current domain:</strong> ${url.hostname}<br>
                        <strong>Extension works on:</strong> 2763pages.on.websim.com
                    `;
                    domainInfo.style.background = '#fff3cd';
                    domainInfo.style.borderColor = '#ffc107';
                    domainInfo.style.color = '#856404';
                }
                
                return isTargetDomain;
            }
        } catch (error) {
            console.error('Error checking domain:', error);
        }
        return false;
    }
    
    // Initialize popup
    async function init() {
        // Get current status
        const currentStatus = await getCurrentStatus();
        updateUI(currentStatus);
        
        // Check if we're on the correct domain
        await checkCurrentDomain();
        
        // Add event listener for toggle button
        toggleButton.addEventListener('click', toggleExtension);
    }
    
    // Start initialization
    init();
});