/**
 * Wrapper around Chrome's storage API to enable Promises and uniform access.
 */
export const storage = {
    get: async <T>(key: string): Promise<T | null> => {
        return new Promise((resolve) => {
            chrome.storage.local.get([key], (result) => {
                if (result[key]) {
                    try {
                        resolve(JSON.parse(result[key]));
                    } catch (e) {
                        // In case it was stored as raw value instead of JSON
                        resolve(result[key]);
                    }
                } else {
                    resolve(null);
                }
            });
        });
    },

    set: async <T>(key: string, value: T): Promise<void> => {
        return new Promise((resolve) => {
            chrome.storage.local.set({ [key]: JSON.stringify(value) }, () => {
                resolve();
            });
        });
    },

    remove: async (key: string): Promise<void> => {
        return new Promise((resolve) => {
            chrome.storage.local.remove([key], () => {
                resolve();
            });
        });
    }
};
