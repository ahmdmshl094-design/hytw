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
  
  try {
    const threadInfo = await api.getThreadInfo(threadID);
    const admins = threadInfo.adminIDs.map(a => a.id);
    const { ADMINBOT } = global.config;
    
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

  const settings = data[threadID];
  
  let msg = "⚙️ إعدادات حماية المجموعة ⚙️\n";
  msg += "━━━━━━━━━━━━━━━━━━━━━\n\n";
  msg += `1️⃣ منع تغير الكنيات: ${settings.antiNickname ? "✅ مفعل" : "❌ معطل"}\n`;
  msg += `2️⃣ منع المغادرة: ${settings.antiLeave ? "✅ مفعل" : "❌ معطل"}\n`;
  msg += `3️⃣ منع تغير اسم المجموعة: ${settings.antiName ? "✅ مفعل" : "❌ معطل"}\n`;
  msg += `4️⃣ منع تغيير صورة المجموعة: ${settings.antiImage ? "✅ مفعل" : "❌ معطل"}\n\n`;
  msg += "━━━━━━━━━━━━━━━━━━━━━\n";
  msg += "📝 رد برقم الإعداد لتفعيله/تعطيله";

  api.sendMessage(msg, threadID, (err, info) => {
    if (!err) {
      global.client.handleReply.push({
        name: this.config.name,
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
  
  if (isNaN(choice) || choice < 1 || choice > 4) {
    return api.sendMessage("❌ اختر رقم من 1 إلى 4", threadID, messageID);
  }

  const data = loadData();
  
  if (!data[threadID]) {
    data[threadID] = {
      enabled: true,
      name: "",
      image: "",
      nicknames: {},
      antiNickname: false,
      antiLeave: false,
      antiName: false,
      antiImage: false
    };
  }

  try {
    const info = await api.getThreadInfo(threadID);
    data[threadID].name = info.threadName || "";
    data[threadID].nicknames = info.nicknames || {};
    data[threadID].enabled = true;
  } catch (e) {}

  let settingName = "";
  let settingKey = "";

  switch (choice) {
    case 1:
      settingKey = "antiNickname";
      settingName = "منع تغير الكنيات";
      break;
    case 2:
      settingKey = "antiLeave";
      settingName = "منع المغادرة";
      break;
    case 3:
      settingKey = "antiName";
      settingName = "منع تغير اسم المجموعة";
      break;
    case 4:
      settingKey = "antiImage";
      settingName = "منع تغيير صورة المجموعة";
      break;
  }

  data[threadID][settingKey] = !data[threadID][settingKey];
  const newStatus = data[threadID][settingKey];
  
  saveData(data);

  const statusText = newStatus ? "✅ تم تفعيل" : "❌ تم تعطيل";
  api.sendMessage(`${statusText} ${settingName}`, threadID, messageID);
};
