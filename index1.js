const axios = require('axios');
const readline = require('readline');
const fs = require('fs');

// Fungsi untuk membuat penundaan (delay)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Membaca cookie dari file token.txt secara sinkron
let cookie;
try {
    cookie = fs.readFileSync('token.txt', 'utf8').trim();
    console.log('✅ Cookie berhasil dimuat dari token.txt');
} catch (err) {
    console.error('❌ Gagal membaca file token.txt. Pastikan file ada dan berisi cookie yang valid.');
    process.exit(1);
}

// Konfigurasi Header
const headers = {
    'authority': 'app.appleville.xyz',
    'accept': '*/*',
    'accept-encoding': 'gzip, deflate, br, zstd',
    'accept-language': 'en-US,en;q=0.9',
    'cache-control': 'no-cache',
    'content-type': 'application/json',
    'origin': 'https://app.appleville.xyz',
    'pragma': 'no-cache',
    'referer': 'https://app.appleville.xyz/',
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36',
    'x-trpc-source': 'nextjs-react',
    'cookie': cookie
};

/**
 * Membeli benih gandum sekali.
 */
async function buyWheat() {
    console.log('⏳ Membeli benih gandum...');
    const payload = {
        "0": {
            "json": {
                "key": "wheat",
                "type": "SEED",
                "quantity": 1
            }
        }
    };
    try {
        const response = await axios.post('https://app.appleville.xyz/api/trpc/core.buyItem?batch=1', payload, { headers });
        if (response.status === 200) {
            console.log('✅ Berhasil membeli benih gandum!');
        } else {
            console.log('❌ Gagal membeli benih gandum:', response.status);
        }
    } catch (error) {
        console.error('❌ Terjadi kesalahan saat membeli:', error.message);
    }
}

/**
 * Menanam benih gandum di 3 slot dengan jeda 0.3 detik.
 */
async function plantThreeSeeds() {
    console.log('⏳ Menanam 3 benih gandum di slot 1, 2, dan 3...');
    for (let i = 1; i <= 3; i++) {
        const payload = {
            "0": {
                "json": {
                    "slotIndex": i,
                    "seedKey": "wheat"
                }
            }
        };
        try {
            await axios.post('https://app.appleville.xyz/api/trpc/core.plantSeed?batch=1', payload, { headers });
            console.log(`✅ Berhasil menanam benih gandum di slot ${i}.`);
            await delay(300); // Jeda 0.3 detik
        } catch (error) {
            console.error(`❌ Gagal menanam benih gandum di slot ${i}:`, error.message);
        }
    }
}

/**
 * Memanen gandum dari 3 slot dengan jeda 0.3 detik.
 */
async function harvestThreeSeeds() {
    console.log('⏳ Memanen gandum dari 3 slot...');
    for (let i = 1; i <= 3; i++) {
        const payload = {
            "0": {
                "json": {
                    "slotIndex": i
                }
            }
        };
        try {
            await axios.post('https://app.appleville.xyz/api/trpc/core.harvest?batch=1', payload, { headers });
            console.log(`✅ Berhasil memanen gandum dari slot ${i}.`);
            await delay(300); // Jeda 0.3 detik
        } catch (error) {
            console.error(`❌ Gagal memanen gandum dari slot ${i}:`, error.message);
        }
    }
}

async function main() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const loopCount = await new Promise(resolve => {
        rl.question('Berapa banyak loop yang ingin Anda lakukan? ', (answer) => {
            resolve(parseInt(answer, 10));
            rl.close();
        });
    });

    if (isNaN(loopCount) || loopCount <= 0) {
        console.log('Jumlah loop tidak valid. Berhenti.');
        return;
    }

    console.log(`Memulai otomatisasi untuk ${loopCount} loop.`);
    for (let i = 0; i < loopCount; i++) {
        console.log(`\n--- Loop ke-${i + 1} ---`);
        
        // Membeli 3 benih gandum dengan jeda 0.3 detik
        for (let j = 0; j < 3; j++) {
            await buyWheat();
            await delay(300);
        }

        await plantThreeSeeds();

        const waitTime = Math.floor(Math.random() * (9000 - 7000 + 1)) + 7000;
        console.log(`🌱 Menunggu panen selama ${Math.round(waitTime / 1000)} detik...`);
        await delay(waitTime); // Jeda 7-9 detik
        
        await harvestThreeSeeds();

        // Jeda antara loop
        if (i < loopCount - 1) { 
            const interLoopDelay = Math.floor(Math.random() * (15000 - 7000 + 1)) + 7000;
            console.log(`Menunggu ${Math.round(interLoopDelay / 1000)} detik sebelum loop berikutnya...`);
            await delay(interLoopDelay);
        }
    }
    console.log('\n✅ Otomatisasi selesai.');
}

main();