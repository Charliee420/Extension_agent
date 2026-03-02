// Service Worker serves as the timer host and state manager backend.

let timerInterval: number | null = null;
let timeLeft = 25 * 60; // default 25 mins

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'START_TIMER') {
        if (!timerInterval) {
            // Clear any existing alarms to avoid overlap
            chrome.alarms.clear('pomodoroTimer');
            // Create alarm to tick every minute for persistence, but we also run setInterval for instant updates if service worker is alive

            timerInterval = self.setInterval(() => {
                timeLeft -= 1;
                chrome.storage.local.set({ timerState: timeLeft });
                if (timeLeft <= 0) {
                    self.clearInterval(timerInterval!);
                    timerInterval = null;
                    chrome.notifications.create({
                        type: 'basic',
                        iconUrl: 'icons/icon-128.png',
                        title: 'Focus Session Complete!',
                        message: 'Great job! Time for a short break.',
                    });
                }
            }, 1000);
            sendResponse({ status: 'started' });
        }
    }

    if (request.action === 'STOP_TIMER') {
        if (timerInterval) {
            self.clearInterval(timerInterval);
            timerInterval = null;
        }
        sendResponse({ status: 'stopped' });
    }

    if (request.action === 'GET_TIMER_STATE') {
        sendResponse({ timeLeft, isRunning: timerInterval !== null });
    }
});
