const fs = require("fs");
const path = require("path");

// مسار تخزين الإعدادات
const dataPath = path.join(__dirname, "groupProtection.json");

function loadData() {
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, "{}");
  return JSON.parse(fs.readFileSync(dataPath));
}

function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

module.exports.config = {
  name: "اعدادات",
  version: "7.0.0",
  hasPermssion: 2,
  credits: "Mohamed Idris",
  description: "قائمة إعدادات حماية المجموعة",
  usages: "اعدادات",
  commandCategory: "الإدارة",
  cooldowns: 5
};

function formatGroupSettings(s) {
  return `
📌 ⌈ ⚙️ إعدادات حماية المجموعة ⌋

1️⃣ 🛡️ مكافحة الإزعاج       : [${s.spamProtect ? "✅ مفعل" : "❌ معطل"}]
2️⃣ 🚪 مكافحة الخروج         : [${s.leaveProtect ? "✅ مفعل" : "❌ معطل"}]
3️⃣ 🏷️ حماية الاسم           : [${s.nameProtect ? "✅ مفعل" : "❌ معطل"}]
4️⃣ 🖼️ حماية الصورة          : [${s.photoProtect ? "✅ مفعل" : "❌ معطل"}]
5️⃣ 👤 حماية الكنيات         : [${s.nickProtect ? "✅ مفعل" : "❌ معطل"}]
6️⃣ 📢 إخطار الأحداث         : [${s.eventProtect ? "✅ مفعل" : "❌ معطل"}]

➡️ أرسل رقم/أرقام لتغيير الإعداد 🔢
`;
}

// حفظ الكنيات الأصلية
async function saveOriginalNicknames(api, threadID, data) {
  const info = await api.getThreadInfo(threadID);
  data[threadID].nicknames = {};
  for (const id of info.participantIDs) {
    data[threadID].nicknames[id] = info.nicknames?.[id] || "";
  }
  saveData(data);
}

module.exports.run = async function ({ api, event }) {
  const sender = event.senderID;
  const threadID = event.threadID;
  const data = loadData();
  const info = await api.getThreadInfo(threadID);

  if (!info.adminIDs.some(e => e.id === sender))
    return api.sendMessage("❌ هذا الأمر للأدمن فقط!", threadID);

  if (!data[threadID]) {
    data[threadID] = {
      spamProtect: false,
      leaveProtect: false,
      nameProtect: false,
      photoProtect: false,
      nickProtect: false,
      eventProtect: false,
      originalName: info.threadName,
      originalImage: info.imageSrc || null,
      nicknames: {}
    };
    await saveOriginalNicknames(api, threadID, data);
    saveData(data);
  }

  api.sendMessage(formatGroupSettings(data[threadID]), threadID, (e, msg) => {
    global.client.handleReply.push({
      name: module.exports.config.name,
      messageID: msg.messageID,
      adminID: sender
    });
  });
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  const sender = event.senderID;
  const threadID = event.threadID;

  if (sender !== handleReply.adminID)
    return api.sendMessage("❌ فقط الأدمن يمكنه تعديل الإعدادات!", threadID);

  const numbers = event.body.match(/\d+/g);
  if (!numbers)
    return api.sendMessage("⚠️ أرسل رقم أو أكثر.", threadID);

  const data = loadData();
  const info = await api.getThreadInfo(threadID);
  const botAdmin = info.adminIDs.some(e => e.id === api.getCurrentUserID());

  if (!botAdmin)
    return api.sendMessage("⚠️ يجب أن يكون البوت أدمن!", threadID);

  if (!data[threadID]) {
    data[threadID] = {
      spamProtect: false,
      leaveProtect: false,
      nameProtect: false,
      photoProtect: false,
      nickProtect: false,
      eventProtect: false,
      originalName: info.threadName,
      originalImage: info.imageSrc || null,
      nicknames: {}
    };
  }

  numbers.forEach(num => {
    switch (parseInt(num)) {
      case 1: data[threadID].spamProtect = !data[threadID].spamProtect; break;
      case 2: data[threadID].leaveProtect = !data[threadID].leaveProtect; break;
      case 3: data[threadID].nameProtect = !data[threadID].nameProtect; break;
      case 4: data[threadID].photoProtect = !data[threadID].photoProtect; break;
      case 5: data[threadID].nickProtect = !data[threadID].nickProtect; break;
      case 6: data[threadID].eventProtect = !data[threadID].eventProtect; break;
    }
  });

  saveData(data);

  api.sendMessage(
    "✅ تم تحديث الإعدادات!\n" + formatGroupSettings(data[threadID]),
    threadID
  );
};