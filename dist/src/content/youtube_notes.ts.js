function extractTranscript() {
  console.log("Looking for YouTube transcript...");
  const transcriptSections = document.querySelectorAll("ytd-transcript-segment-renderer .segment-text");
  if (transcriptSections.length === 0) {
    return "Ensure transcript is opened to automatically extract closed captions.";
  }
  const notes = Array.from(transcriptSections).map((node) => node.textContent?.trim() || "").join(" ");
  return notes;
}
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "EXTRACT_YT_NOTES") {
    const transcriptText = extractTranscript();
    sendResponse({ text: transcriptText });
  }
});
