// Content script for Page Updater extension
// Replaces "2763" with "2762" in text content and URLs

(function() {
    'use strict';
    
    let isEnabled = true;
    let observer = null;
    
    // Check if extension is enabled
    async function checkEnabled() {
        try {
            const result = await chrome.storage.sync.get(['enabled']);
            isEnabled = result.enabled !== false; // Default to true
        } catch (error) {
            console.log('Extension storage access failed, defaulting to enabled');
            isEnabled = true;
        }
    }
    
    // Replace text in text nodes
    function replaceTextInNode(node) {
        if (!isEnabled || node.nodeType !== Node.TEXT_NODE) return;
        
        const originalText = node.textContent;
        const newText = originalText.replace(/2763/g, '2762');
        
        if (newText !== originalText) {
            node.textContent = newText;
        }
    }
    
    // Replace URLs in href attributes
    function replaceURLsInElement(element) {
        if (!isEnabled) return;
        
        // Handle href attributes in links
        if (element.tagName === 'A' && element.href) {
            element.href = element.href.replace(/2763/g, '2762');
        }
        
        // Handle src attributes in images, scripts, etc.
        if (element.src) {
            element.src = element.src.replace(/2763/g, '2762');
        }
        
        // Handle other URL attributes
        ['action', 'formaction', 'poster'].forEach(attr => {
            if (element.hasAttribute(attr)) {
                const value = element.getAttribute(attr);
                if (value && value.includes('2763')) {
                    element.setAttribute(attr, value.replace(/2763/g, '2762'));
                }
            }
        });
    }
    
    // Walk through all text nodes and replace content
    function walkTextNodes(node) {
        if (!isEnabled) return;
        
        if (node.nodeType === Node.TEXT_NODE) {
            replaceTextInNode(node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            // Replace URLs in current element
            replaceURLsInElement(node);
            
            // Process child nodes
            for (let child of node.childNodes) {
                walkTextNodes(child);
            }
        }
    }
    
    // Process all elements and text nodes on the page
    function processPage() {
        if (!isEnabled) return;
        
        // Process all text nodes in the document
        const walker = document.createTreeWalker(
            document.body || document.documentElement,
            NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
            {
                acceptNode: function(node) {
                    // Skip script and style elements
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        const tagName = node.tagName.toLowerCase();
                        if (tagName === 'script' || tagName === 'style') {
                            return NodeFilter.FILTER_REJECT;
                        }
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );
        
        const nodes = [];
        let node;
        
        // Collect all nodes first to avoid modification during traversal
        while (node = walker.nextNode()) {
            nodes.push(node);
        }
        
        // Process collected nodes
        nodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                replaceTextInNode(node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                replaceURLsInElement(node);
            }
        });
    }
    
    // Set up DOM observer for dynamic content
    function setupObserver() {
        if (observer) {
            observer.disconnect();
        }
        
        observer = new MutationObserver(function(mutations) {
            if (!isEnabled) return;
            
            mutations.forEach(function(mutation) {
                // Process added nodes
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) {
                        walkTextNodes(node);
                    }
                });
                
                // Process modified attributes
                if (mutation.type === 'attributes' && mutation.target.nodeType === Node.ELEMENT_NODE) {
                    replaceURLsInElement(mutation.target);
                }
            });
        });
        
        // Start observing
        observer.observe(document.body || document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['href', 'src', 'action', 'formaction', 'poster']
        });
    }
    
    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'toggleEnabled') {
            isEnabled = message.enabled;
            if (isEnabled) {
                processPage();
                setupObserver();
            } else {
                if (observer) {
                    observer.disconnect();
                }
            }
        } else if (message.action === 'getStatus') {
            sendResponse({ enabled: isEnabled });
        }
    });
    
    // Initialize extension
    async function init() {
        await checkEnabled();
        
        if (isEnabled) {
            // Process existing content
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', processPage);
            } else {
                processPage();
            }
            
            // Set up observer for dynamic content
            setupObserver();
        }
        
        console.log('Page Updater extension initialized:', { enabled: isEnabled });
    }
    
    // Start the extension
    init();
})();