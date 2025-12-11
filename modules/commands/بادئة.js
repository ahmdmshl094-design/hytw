import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
    name: "بادئة",
    aliases: ["pf", "setprefix", "setpf", "prefix"],
    permissions: [1, 2], // يمكنك جعلها 0 للجميع
    description: "تغيير بادئة البوت للمجموعة",
    usage: "<البادئة الجديدة>",
    cooldown: 5,
    credits: "『⚡』ᴢᴇʀᴏ『⚡』",
};

const langData = {
    "en_US": {
        "prefix.get": "⚡ Default prefix: {default}\n⚡ Current prefix: {current}",
        "prefix.set": "⚡ Prefix has been set to: {newPrefix}",
        "prefix.tooLong": "❌ Prefix must be less than 5 characters",
        "notGroup": "❌ This command only works in groups",
        "threadDataNotExists": "❌ Thread data not exists",
    },
    "vi_VN": {
        "prefix.get": "⚡ Prefix mặc định: {default}\n⚡ Prefix hiện tại: {current}",
        "prefix.set": "⚡ Prefix đã được đặt thành: {newPrefix}",
        "prefix.tooLong": "❌ Prefix phải ít hơn 5 ký tự",
        "notGroup": "❌ Lệnh này chỉ hoạt động trong nhóm",
        "threadDataNotExists": "❌ Dữ liệu nhóm không tồn tại",
    },

    //───────────────────────────────
    //      🔵 النسخة العربية الجديدة
    //───────────────────────────────
    "ar_AR": {
        "prefix.get":
`╭───⭓ ⚡ *هياتو BOT* ⚡
│
│ 🔹 *البادئة الأساسية:* {default}
│ 🔸 *البادئة الحالية:* {current}
│
╰───⭓ ✨ لتغيير البادئة:
   › prefix <بادئة جديدة>`,

        "prefix.set": "⚡ تم تغيير البادئة إلى: {newPrefix}",
        "prefix.tooLong": "❌ يجب أن تكون البادئة أقل من 5 أحرف",
        "notGroup": "❌ هذا الأمر يعمل في المجموعات فقط",
        "threadDataNotExists": "❌ لا توجد بيانات للمجموعة",
    }
};

export default {
    config,
    langData,

    onStart: async function ({ message, event, args, threadsData, getLang }) {

        // إذا الأمر خارج مجموعة
        if (event.isGroup === false)
            return message.reply(getLang("notGroup"));

        const thread = await threadsData.get(event.threadID);
        if (!thread)
            return message.reply(getLang("threadDataNotExists"));

        // عرض البادئة بدون تغيير
        if (!args[0]) {
            return message.reply(
                getLang("prefix.get", {
                    default: global.config.PREFIX,
                    current: thread.data.prefix || global.config.PREFIX
                })
            );
        }

        const newPrefix = args[0];

        // شرط الطول
        if (newPrefix.length > 5)
            return message.reply(getLang("prefix.tooLong"));

        // حفظ البادئة
        await threadsData.set(event.threadID, newPrefix, "data.prefix");

        return message.reply(
            getLang("prefix.set", { newPrefix })
        );
    }
};