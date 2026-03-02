/**
 * Injected script to handle YouTube transcription reading and scraping.
 */

function extractTranscript() {
    console.log("Looking for YouTube transcript...");
    // YouTube subtitles usually live inside ytd-transcript-renderer elements.
    // Full scraping logic requires clicking the "show transcript" button.

    const transcriptSections = document.querySelectorAll('ytd-transcript-segment-renderer .segment-text');

    if (transcriptSections.length === 0) {
        return "Ensure transcript is opened to automatically extract closed captions.";
    }

    const notes = Array.from(transcriptSections).map((node) => node.textContent?.trim() || '').join(' ');

    return notes;
}

// Listen for messages from background/popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'EXTRACT_YT_NOTES') {
        const transcriptText = extractTranscript();
        sendResponse({ text: transcriptText });
    }
});
