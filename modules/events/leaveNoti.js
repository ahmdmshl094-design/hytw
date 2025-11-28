module.exports.config = {
  name: "leaveNoti",
  eventType: ["log:unsubscribe"],
  version: "1.0.1",
  credits: "HĐGN",
  description: "إشعار فخم عند خروج أي عضو أو البوت مع GIF/صورة/فيديو عشوائي"
};

module.exports.onLoad = function () {
  const { existsSync, mkdirSync } = global.nodemodule["fs-extra"];
  const { join } = global.nodemodule["path"];
  const path = join(__dirname, "cache", "leaveGif", "randomgif");
  if (!existsSync(path)) mkdirSync(path, { recursive: true });
};

module.exports.run = async function({ api, event, Users, Threads }) {
  if (event.logMessageData.leftParticipantFbId == api.getCurrentUserID()) return;

  const { createReadStream, readdirSync } = global.nodemodule["fs-extra"];
  const { join } = global.nodemodule["path"];
  const { threadID } = event;

  const moment = require("moment-timezone");
  const time = moment.tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY || HH:mm:ss");

  // الحصول على معلومات العضو المغادر
  const leftID = event.logMessageData.leftParticipantFbId;
  const userInfo = await Users.getData(leftID);
  const userName = userInfo.name || "عضو مجهول";

  // جلب معلومات عدد الأعضاء المتبقين
  const threadInfo = await api.getThreadInfo(threadID);
  const memberCount = threadInfo.participantIDs.length;

  // اختيار GIF/صورة/فيديو عشوائي
  const mediaPath = join(__dirname, "cache", "leaveGif", "randomgif");
  const mediaFiles = readdirSync(mediaPath);
  let attachment = null;
  if (mediaFiles.length != 0) {
    const randomMedia = mediaFiles[Math.floor(Math.random() * mediaFiles.length)];
    attachment = createReadStream(join(mediaPath, randomMedia));
  }

  // رسالة وداع فخمة مع التعديل المطلوب
  const messageBody = `
✨⚔ وداع الأبطال ⚔✨
────────────────────────
👑 لقد غادرنا: ${userName}
📊 عدد الأعضاء الحاليين: ${memberCount}
🕌 تذكير: اذكر الله كثيراً
────────────────────────
🌟 كنت عبداً وضيعاً يشبه القاصرات 🌟
🕰 التاريخ والوقت: ${time}
`;

  // إرسال الرسالة
  return api.sendMessage({ body: messageBody, attachment }, threadID);
};