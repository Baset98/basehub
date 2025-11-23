const axios = require('axios');

// --- تنظیمات ---
// 1. لینک اختصاصی Alchemy شما
const ALCHEMY_URL = "https://base-mainnet.g.alchemy.com/v2/FyOWAiQRAtBBgp0FhEY-V";

// 2. آدرس کیف پولی که می‌خواهید امتیاز آن را چک کنید
// (می‌توانید این آدرس را تغییر دهید)
const TARGET_WALLET = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"; 

async function calculateBaseScore() {
    console.clear();
    console.log("🚀 در حال اتصال به نود Alchemy و آنالیز شبکه Base...");
    console.log(`🔍 آدرس هدف: ${TARGET_WALLET}\n`);

    try {
        // درخواست اول: دریافت موجودی (Balance)
        const balanceReq = await axios.post(ALCHEMY_URL, {
            jsonrpc: "2.0",
            id: 1,
            method: "eth_getBalance",
            params: [TARGET_WALLET, "latest"]
        });

        // درخواست دوم: دریافت تعداد تراکنش‌ها (Nonce/Tx Count)
        const txCountReq = await axios.post(ALCHEMY_URL, {
            jsonrpc: "2.0",
            id: 2,
            method: "eth_getTransactionCount",
            params: [TARGET_WALLET, "latest"]
        });

        // --- پردازش داده‌ها ---
        const balanceHex = balanceReq.data.result;
        const txCountHex = txCountReq.data.result;

        // تبدیل از هگزادسیمال به عدد خوانا
        const txCount = parseInt(txCountHex, 16);
        const balanceWei = BigInt(balanceHex);
        // تبدیل Wei به ETH (هر ETH برابر 10 به توان 18 Wei است)
        const balanceEth = Number(balanceWei) / 1e18;

        // --- سیستم امتیازدهی (Logic) ---
        // فرمول: هر تراکنش = 10 امتیاز | هر 1 اتریوم = 50 امتیاز
        const txScore = txCount * 10;
        const balanceScore = Math.floor(balanceEth * 50);
        const totalScore = txScore + balanceScore;

        // تعیین رنک (Rank)
        let rank = "Newbie 👶";
        if (totalScore > 100) rank = "Explorer 🧭";
        if (totalScore > 500) rank = "Base Believer 🔵";
        if (totalScore > 2000) rank = "Base OG 👑";

        // --- نمایش خروجی زیبا ---
        console.log("==================================");
        console.log("      📊 BASE SCORE BOARD         ");
        console.log("==================================");
        console.log(`💰 موجودی:       ${balanceEth.toFixed(4)} ETH`);
        console.log(`🔄 تعداد تراکنش: ${txCount}`);
        console.log("----------------------------------");
        console.log(`🏆 امتیاز کل:    ${totalScore}`);
        console.log(`🎖️  رتبه شما:    ${rank}`);
        console.log("==================================\n");

    } catch (error) {
        console.error("❌ خطا در دریافت اطلاعات:", error.message);
        if(error.response) console.error(error.response.data);
    }
}

// اجرای برنامه
calculateBaseScore();