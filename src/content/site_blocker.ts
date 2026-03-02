/**
 * Super lightweight script attached at document_start to immediately redirect blocks.
 */

const BLOCKED_DOMAINS = ["instagram.com", "reddit.com", "tiktok.com"];
const MOTIVATIONAL_SCREEN_HTML = `
  <div style="height: 100vh; width: 100vw; display: flex; align-items: center; justify-content: center; background: #0f172a; color: white; flex-direction: column; font-family: sans-serif;">
    <h1 style="font-size: 3rem; margin-bottom: 20px;">Focus Time Block</h1>
    <p style="font-size: 1.5rem; max-width: 600px; text-align: center;">You are currently in a focus session. Get back to work!</p>
    <a href="javascript:history.back()" style="margin-top: 30px; padding: 10px 20px; background: #6366f1; border-radius: 8px; color: white; text-decoration: none;">Go Back</a>
  </div>
`;

window.addEventListener('beforescriptexecute', () => {
    chrome.storage.local.get(['isFocusModeActive'], (result) => {
        if (result.isFocusModeActive) {
            const currentHost = window.location.hostname;
            const isBlocked = BLOCKED_DOMAINS.some(domain => currentHost.includes(domain));

            if (isBlocked) {
                document.documentElement.innerHTML = MOTIVATIONAL_SCREEN_HTML;
                document.documentElement.style.overflow = 'hidden';
            }
        }
    });
});

chrome.storage.local.get(['isFocusModeActive'], (result) => {
    if (result.isFocusModeActive) {
        const currentHost = window.location.hostname;
        const isBlocked = BLOCKED_DOMAINS.some(domain => currentHost.includes(domain));

        if (isBlocked) {
            document.body.innerHTML = MOTIVATIONAL_SCREEN_HTML;
            document.body.style.overflow = 'hidden';
        }
    }
});
