const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "groupProtection.json");

function loadData() {
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "{}");
  try {
    return JSON.parse(fs.readFileSync(dataFile));
  } catch (e) {
    return {};
  }
}

function saveData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

module.exports.config = {
  name: "اعدادات",
  version: "1.0.0",
  hasPermssion: 1,
  credits: "مطور",
  description: "إعدادات حماية المجموعة",
  commandCategory: "إدارة",
  usages: "اعدادات",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID, senderID } = event;

  // 🔐 إصلاح صلاحيات المشرفين + المطور
  try {
    const threadInfo = await api.getThreadInfo(threadID);
    const admins = threadInfo.adminIDs.map(a => a.id);

    const ADMINBOT = Array.isArray(global.config?.ADMINBOT)
      ? global.config.ADMINBOT
      : [];

    if (!admins.includes(senderID) && !ADMINBOT.includes(senderID)) {
      return api.sendMessage("❌ هذا الأمر للمشرفين فقط!", threadID, messageID);
    }
  } catch (e) {
    return api.sendMessage("⚠️ خطأ في التحقق من الصلاحيات", threadID, messageID);
  }

  const data = loadData();

  if (!data[threadID]) {
    data[threadID] = {
      enabled: false,
      name: "",
      image: "",
      nicknames: {},
      antiNickname: false,
      antiLeave: false,
      antiName: false,
      antiImage: false
    };
    saveData(data);
  }

  const s = data[threadID];

  // ✨ قائمة جميلة ومعدّلة بالكامل
  let msg =
`✨⚙️ **إعــدادات حــمــايــة الــمــجــمــوعــة** ⚙️✨
━━━━━━━━━━━━━━━━━━━━━━━

1️⃣ • **منع تغيير الكنيات:** ${s.antiNickname ? "🟢 مفعل" : "🔴 معطل"}
2️⃣ • **منع المغادرة:** ${s.antiLeave ? "🟢 مفعل" : "🔴 معطل"}
3️⃣ • **منع تغيير اسم المجموعة:** ${s.antiName ? "🟢 مفعل" : "🔴 معطل"}
4️⃣ • **منع تغيير صورة المجموعة:** ${s.antiImage ? "🟢 مفعل" : "🔴 معطل"}

━━━━━━━━━━━━━━━━━━━━━━━
📩 *قم بالرد على الرسالة برقم الإعداد للتفعيل أو التعطيل.*`;

  api.sendMessage(msg, threadID, (err, info) => {
    if (!err) {
      global.client.handleReply.push({
        name: module.exports.config.name,
        author: senderID,
        messageID: info.messageID,
        type: "settings"
      });
    }
  }, messageID);
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  const { threadID, messageID, senderID, body } = event;

  if (senderID !== handleReply.author) return;

  const choice = parseInt(body.trim());

  if (![1, 2, 3, 4].includes(choice)) {
    return api.sendMessage("❌ اختر رقم من 1 إلى 4 فقط.", threadID, messageID);
  }

  const data = loadData();

  if (!data[threadID]) return;

  let key = "", name = "";

  switch (choice) {
    case 1: key = "antiNickname"; name = "منع تغيير الكنيات"; break;
    case 2: key = "antiLeave"; name = "منع المغادرة"; break;
    case 3: key = "antiName"; name = "منع تغيير اسم المجموعة"; break;
    case 4: key = "antiImage"; name = "منع تغيير صورة المجموعة"; break;
  }

  data[threadID][key] = !data[threadID][key];
  saveData(data);

  return api.sendMessage(
    `${data[threadID][key] ? "✅ تم تفعيل" : "❌ تم تعطيل"} ${name}`,
    threadID,
    messageID
  );
};