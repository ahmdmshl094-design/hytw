const config = {
    name: "انمي",
    aliases: ["anime", "waifu", "neko"],
    version: "2.0.0",
    description: "صور انمي متنوعة",
    usage: "[الفئة]",
    cooldown: 3,
    permissions: [0, 1, 2],
    credits: "هياتو"
}

const langData = {
    "en_US": {
        "invalidCategory": "⚡ Available categories:\n{categories}",
        "error": "❌ Error, try again later"
    },
    "vi_VN": {
        "invalidCategory": "⚡ Các danh mục:\n{categories}",
        "error": "❌ Lỗi, thử lại sau"
    },
    "ar_SY": {
        "invalidCategory": `
╔═══════════════════════════╗
║        🐦‍⬛ هياتو 🐦‍⬛
╠═══════════════════════════╣
║ 💡 الفئات المتاحة:
╚═══════════════════════════╝

{categories}

╔═══════════════════════════╗
║ 💡 مثال: .انمي waifu
╚═══════════════════════════╝`,
        "error": "❌ حدث خطأ، حاول مرة أخرى"
    }
}

const endpoints = ["waifu", "neko", "shinobu", "megumin", "bully", "cuddle", "cry", "hug", "awoo", "kiss", "lick", "pat", "smug", "bonk", "yeet", "blush", "smile", "wave", "highfive", "handhold", "nom", "bite", "glomp", "slap", "kill", "kick", "happy", "wink", "poke", "dance", "cringe"]

async function onCall({ message, args, getLang }) {
    try {
        const input = args[0]?.toLowerCase();
        if (!endpoints.includes(input)) {
            const categoriesFormatted = endpoints.map((e, i) => `⚡ ${e}`).join("\n");
            return message.reply(getLang("invalidCategory", { categories: categoriesFormatted }ان        }

        message.react("⏳");
        const response = await global.GET(`${global.xva_api.sfw}/${input}`);
        const data = response.data;

        if (!data.url) {
            message.react("❌");
            return message.reply(getLang("error"));
        }

        const imageStream = await global.getStream(data.url);
        message.react("✅");
        await message.reply({
            body: `
╔═══════════════════════════╗
║     『🐦‍⬛』هياتو 『🐦‍⬛』
╠═══════════════════════════╣
║ 📂 الفئة: ${input}
╚═══════════════════════════╝`,
            attachment: [imageStream]
        });
    } catch (e) {
        message.react("❌");
        console.error(e);
        message.reply(getLang("error"));
    }
}

export default {
    config,
    langData,
    onCall
}

