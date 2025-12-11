const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports.config = {
  name: "leaveNoti",
  eventType: ["log:unsubscribe"],
  version: "1.0.2",
  credits: "Bot Developer",
  description: "إشعار عند خروج أو طرد عضو مع صورة"
};

module.exports.run = async function({ api, event, Users }) {
  const { threadID } = event;
  const leftID = event.logMessageData.leftParticipantFbId;
  const authorID = event.author;
  const botID = api.getCurrentUserID();

  if (leftID == botID) return;

  const moment = require("moment-timezone");
  const time = moment.tz("Asia/Baghdad").format("DD/MM/YYYY || HH:mm:ss");

  let userName = "عضو";
  try {
    const userInfo = await Users.getData(leftID);
    userName = userInfo.name || "عضو";
  } catch (e) {}

  let threadInfo;
  try {
    threadInfo = await api.getThreadInfo(threadID);
  } catch (e) {
    threadInfo = { participantIDs: [] };
  }
  const memberCount = threadInfo.participantIDs.length;

  const isKicked = authorID !== leftID;

  let messageBody;
  let imageUrl;

  if (isKicked) {
    messageBody = `
🐦‍⬛💥 كان عب💥🐦‍⬛
────────────────────────
 تم تم ${userName}
 عدد الأعضاء الحاليين: ${memberCount}
────────────────────────
ʕ•͡-•ʔ سل على مادرا
🕰 التاريخ والوقت: ${time}
`;
    imageUrl = "https://i.imgur.com/QKeaVnT.jpg";
  } else {
    messageBody = `
🐦‍⬛💔غادر عب المجموعة 
────────────────────────
👋 لقد غادرنا: ${userName}
📊 عدد الأعضاء الحاليين: ${memberCount}
────────────────────────
😔 كنت عبا وضيعا يشبه القاصرات 😔
🕰 التاريخ والوقت: ${time}
`;
    imageUrl = "https://i.imgur.com/1cR6RaY.jpg";
  }

  const imagePath = path.join(__dirname, "cache", "leave_img.jpg");

  try {
    await fs.ensureDir(path.join(__dirname, "cache"));
    const response = await axios.get(imageUrl, { responseType: "arraybuffer" });
    await fs.writeFile(imagePath, response.data);

    return api.sendMessage(
      { body: messageBody, attachment: fs.createReadStream(imagePath) },
      threadID,
      () => fs.unlink(imagePath).catch(() => {})
    );
  } catch (e) {
    return api.sendMessage(messageBody, threadID);
  }
};
