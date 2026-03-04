const https = require('https');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'icons');

// Create the directory if it doesn't exist
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

const download = (url, dest) => {
    return new Promise((resolve, reject) => {
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
                return;
            }

            const file = fs.createWriteStream(dest);
            response.pipe(file);

            file.on('finish', () => {
                file.close();
                resolve();
            });

            file.on('error', (err) => {
                fs.unlink(dest, () => reject(err));
            });
        }).on('error', reject);
    });
};

console.log("Downloading FOCUS icons...");

async function run() {
    try {
        await download('https://placehold.co/128x128/FFFFFF/000000/png?text=FOCUS&font=Oswald', path.join(dir, 'icon-128.png'));
        await download('https://placehold.co/48x48/FFFFFF/000000/png?text=F&font=Oswald', path.join(dir, 'icon-48.png'));
        await download('https://placehold.co/16x16/FFFFFF/000000/png?text=F&font=Oswald', path.join(dir, 'icon-16.png'));

        console.log("✨ Success! Icons have been downloaded to public/icons/");
    } catch (error) {
        console.error("Error downloading icons:", error);
    }
}

run();
