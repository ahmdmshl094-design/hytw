const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "groupProtection.json");

function loadData() {
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "{}");
  return JSON.parse(fs.readFileSync(dataFile));
}

function saveData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

module.exports.config = {
  name: "حماية",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ChatGPT",
  description: "تفعيل حماية المجموعة",
  commandCategory: "الحماية",
  usages: "حماية",
  cooldowns: 5
};

module.exports.run = async ({ api, event }) => {
  const threadID = event.threadID;
  const senderID = event.senderID;

  // ✔️ هذا هو ايديك يا خالد
  const developerID = "61579001370029";

  // جلب معلومات المجموعة لمعرفة المشرفين
  api.getThreadInfo(threadID, (err, info) => {
    if (err) return api.sendMessage("⚠️ خطأ في جلب معلومات المجموعة", threadID);

    const admins = info.adminIDs.map(e => e.id);

    // ❌ منع الاعضاء العاديين من استخدام الأمر
    if (senderID !== developerID && !admins.includes(senderID)) {
      return api.sendMessage("❗ هذا الأمر للمشرفين فقط!", threadID, event.messageID);
    }

    // ✔️ بدء/إيقاف الحماية
    const data = loadData();

    if (!data[threadID]) data[threadID] = { enabled: false, name: "", image: "", nicknames: {} };

    data[threadID].enabled = !data[threadID].enabled;

    if (data[threadID].enabled === true) {
      api.getThreadInfo(threadID, async (err, info) => {
        if (err) return api.sendMessage("⚠️ خطأ في جلب معلومات المجموعة", threadID);

        data[threadID].name = info.threadName || "";
        data[threadID].image = info.imageSrc || "";
        data[threadID].nicknames = info.nicknames || {};

        saveData(data);

        api.sendMessage("🛡️ تم تفعيل حماية المجموعة", threadID);
      });
    } else {
      saveData(data);
      api.sendMessage("❌ تم إيقاف حماية المجموعة", threadID);
    }
  });
};

module.exports.handleEvent = async ({ api, event }) => {
  const data = loadData();
  const id = event.threadID;

  if (!data[id] || !data[id].enabled) return;

  // منع تغيير الاسم
  if (event.logMessageType === "log:thread-name") {
    api.setTitle(data[id].name, id);
    api.sendMessage("❗ ممنوع تغيير اسم المجموعة", id);
  }

  // منع تغيير الصورة
  if (event.logMessageType === "log:thread-image") {
    api.changeGroupImage(data[id].image, id);
    api.sendMessage("❗ ممنوع تغيير صورة المجموعة", id);
  }

  // منع تغيير الكنيات
  if (event.logMessageType === "log:user-nickname") {
    const user = event.logMessageData.participant_id;
    const oldName = data[id].nicknames[user] || "";
    api.changeNickname(oldName, id, user);
    api.sendMessage("❗ ممنوع تغيير الكنيات", id);
  }

  // منع المغادرة — الرسالة الجديدة
  if (event.logMessageType === "log:unsubscribe") {
    const userLeft = event.logMessageData.leftParticipantFbId;
    api.addUserToGroup(userLeft, id);
    api.sendMessage("معرد وين يا عب 🐸✨ تتبلا هنا بس", id);
  }
};