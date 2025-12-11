import axios from "axios";
import fs from "fs";
import { join } from "path";

const config = {
    name: "4k",
    aliases: ["upscale", "4x", "تحسين", "جودة"],
    description: "تحسين جودة الصورة إلى 4K",
    usage: "<رد على صورة أو رابط صورة>",
    cooldown: 15,
    credits: "『🐦‍⬛』هياتو『🐦‍⬛』"
};

const langData = {
    "en_US": {
        "noImage": "Please reply to an image or provide an image URL!",
        "usage": "📸 Usage:\n\n1️⃣ Reply to an image with: 4k\n2️⃣ Or type: 4k [image URL]",
        "processing": "⏳ Processing image...",
        "success": "✨ Image quality enhanced successfully!",
        "error": "❌ Error enhancing image!",
        "tryingApi": "⏳ Trying enhancement service {num}..."
    },
    "ar_SY": {
        "noImage": "❌ يرجى الرد على صورة فقط!",
        "usage": `
╔═══════════════════════════╗
║  🐦‍⬛ أمر تحسين الجودة 🐦‍⬛
╠═══════════════════════════╣
║ 💡 الاستخدام:
║ 
║ 1️⃣ رد على صورة بالأمر: 4k
║ 2️⃣ أو اكتب: 4k [رابط الصورة]
╚═══════════════════════════╝`,
        "processing": "⏳ جاري تحسين الصورة...",
        "success": "✨ تم تحسين جودة الصورة بنجاح!",
        "error": "❌ حدث خطأ أثناء تحسين الصورة!",
        "tryingApi": "⏳ جاري المحاولة {num}..."
    }
};

async function upscaleImage(imageUrl) {
    const APIs = [
        {
            name: "remini",
            url: `https://api.ryzendesu.vip/api/ai/remini?url=${encodeURIComponent(imageUrl)}`,
            getImage: (data) => data.url || data.result || data.image
        },
        {
            name: "upscale",
            url: `https://api.siputzx.my.id/api/ai/upscale?url=${encodeURIComponent(imageUrl)}`,
            getImage: (data) => data.data || data.result || data.url
        },
        {
            name: "enhance",
            url: `https://api.zetsu.xyz/api/upscale?url=${encodeURIComponent(imageUrl)}`,
            getImage: (data) => data.result || data.url || data.image
        }
    ];

    let lastError = null;
    let attemptNum = 0;
    
    for (const api of APIs) {
        attemptNum++;
        try {
            console.log(`[4k] Trying ${api.name} (attempt ${attemptNum})...`);
            
            const { data, status } = await axios.get(api.url, { 
                timeout: 90000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36'
                },
                validateStatus: () => true
            });
            
            if (status !== 200) {
                console.log(`[4k] ${api.name} returned status ${status}`);
                continue;
            }
            
            if (data.status === false || data.error) {
                console.log(`[4k] ${api.name} returned error in response`);
                continue;
            }
            
            let resultUrl = api.getImage(data);
            
            if (resultUrl && typeof resultUrl === 'string' && resultUrl.startsWith('http')) {
                console.log(`[4k] ${api.name} success, downloading result...`);
                const imageResponse = await axios.get(resultUrl, { 
                    responseType: 'arraybuffer',
                    timeout: 60000,
                    validateStatus: (s) => s === 200
                });
                
                if (imageResponse.data && imageResponse.data.length > 1000) {
                    return Buffer.from(imageResponse.data);
                }
            }
            
            if (resultUrl && typeof resultUrl === 'string' && resultUrl.startsWith('data:image')) {
                const base64Data = resultUrl.replace(/^data:image\/\w+;base64,/, '');
                const buffer = Buffer.from(base64Data, 'base64');
                if (buffer.length > 1000) {
                    return buffer;
                }
            }
            
            console.log(`[4k] ${api.name} - No valid result`);
            
        } catch (err) {
            lastError = err;
            console.error(`[4k] API ${api.name} failed:`, err.message);
            continue;
        }
    }
    
    throw lastError || new Error("فشلت جميع محاولات تحسين الصورة - جرب مرة أخرى لاحقاً");
}

async function onCall({ message, args, getLang }) {
    const { type, messageReply } = message;

    try {
        let imageUrl;
        
        if (type === "message_reply" && messageReply?.attachments?.[0]) {
            if (messageReply.attachments[0].type === "photo") {
                imageUrl = messageReply.attachments[0].url;
            } else {
                return message.reply(getLang("noImage"));
            }
        } else if (args[0]) {
            imageUrl = args.join(" ").trim();
            if (!imageUrl.match(/^https?:\/\//i)) {
                return message.reply(getLang("usage"));
            }
        } else {
            return message.reply(getLang("usage"));
        }

        try {
            await message.react("⏳");
        } catch (e) {}

        const upscaledImage = await upscaleImage(imageUrl);

        const outputPath = join(global.cachePath, `upscaled_${Date.now()}_${Math.random().toString(36).slice(2)}.png`);
        fs.writeFileSync(outputPath, upscaledImage);

        try {
            await message.react("✅");
        } catch (e) {}

        await message.reply({
            body: getLang("success"),
            attachment: fs.createReadStream(outputPath)
        });

        setTimeout(() => {
            try {
                if (fs.existsSync(outputPath)) {
                    fs.unlinkSync(outputPath);
                }
            } catch (e) {}
        }, 30000);

    } catch (error) {
        console.error("[4k] Command error:", error);
        try {
            await message.react("❌");
        } catch (e) {}
        return message.reply(`${getLang("error")}\n\n📝 ${error.message}`);
    }
}

export default {
    config,
    langData,
    onCall
};
