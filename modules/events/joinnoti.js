const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports.config = {
  name: "joinNoti",
  eventType: ["log:subscribe"],
  version: "1.0.3",
  credits: "Bot Developer",
  description: "ترحيب بالأعضاء الجدد مع صورة"
};

module.exports.run = async function({ api, event, Users }) {
  const { threadID } = event;

  if (event.logMessageData.addedParticipants.some(i => i.userFbId == api.getCurrentUserID())) {
    api.changeNickname(`[ ${global.config.PREFIX} ] • ${(!global.config.BOTNAME) ? "بوت هياتو" : global.config.BOTNAME}`, threadID, api.getCurrentUserID());
    return api.sendMessage(`[✅ تم الاتصال بنجاح]`, threadID);
  } 

  try {
    const { threadName, participantIDs } = await api.getThreadInfo(threadID);

    for (const newMember of event.logMessageData.addedParticipants) {
      const userName = newMember.fullName;

      const wisdoms = [
        "من جد وجد ومن زرع حصد.",
        "الصبر مفتاح الفرج.",
        "من توكل على الله فهو حسبه.",
        "العلم نور والجهل ظلام.",
        "لا يضر مع الله شيء."
      ];
      const wisdom = wisdoms[Math.floor(Math.random() * wisdoms.length)];

      const messageBody = `
✨🌸 مرحباً بك يا ${userName} 🌸✨

💡 حكمة اليوم: ${wisdom}

👥 عدد أعضاء المجموعة الآن: ${participantIDs.length}

🕌 تذكير: اذكر الله كثيراً
────────────────────────
🌟 استمتع معنا وكن من أساطير هياتو 🌟
`;

      const welcomeImage = "https://i.imgur.com/Jz2fLgT.jpg";
      const imagePath = path.join(__dirname, "cache", "welcome_img.jpg");

      try {
        await fs.ensureDir(path.join(__dirname, "cache"));
        const response = await axios.get(welcomeImage, { responseType: "arraybuffer" });
        await fs.writeFile(imagePath, response.data);

        await api.sendMessage(
          { body: messageBody, attachment: fs.createReadStream(imagePath) },
          threadID,
          () => fs.unlink(imagePath).catch(() => {})
        );
      } catch (e) {
        await api.sendMessage(messageBody, threadID);
      }
    }

  } catch (e) {
    console.error(e);
  }
};
