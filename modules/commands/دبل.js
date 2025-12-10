module.exports.config = {
  name: "دبل",
  version: "1.0.0",
  hasPermssion: 1,
  credits: "مطور",
  description: "إضافة وحذف شخص 7 مرات من المجموعة",
  commandCategory: "إدارة",
  usages: "دبل للعب [رد على رسالة أو منشن]",
  cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  if (args[0]?.toLowerCase() !== "للعب") {
    return api.sendMessage("❌ استخدم: دبل للعب", threadID, messageID);
  }

  let targetId = null;

  if (event.messageReply) {
    targetId = event.messageReply.senderID;
  } else if (event.mentions && Object.keys(event.mentions).length > 0) {
    targetId = Object.keys(event.mentions)[0];
  } else {
    return api.sendMessage("❌ رد على رسالة شخص أو منشنه", threadID, messageID);
