module.exports.config = {
  name: "حذف",
  version: "1.0.0",
  hasPermssion: 1, // فقط المسؤولين
  credits: "ChatGPT",
  description: "عند الرد على رسالة البوت بكلمة حذف سيتم حذف رسالة البوت",
  commandCategory: "أدوات",
  usages: "قم بالرد على رسالة البوت واكتب حذف",
  cooldowns: 1
};

module.exports.run = async function ({ api, event }) {
  const { messageReply, senderID, threadID } = event;

  // التحقق من وجود رد على رسالة
  if (!messageReply) {
    return api.sendMessage("⚠️ يجب عليك الرد على رسالة البوت ثم كتابة: حذف", threadID, event.messageID);
  }

  // التحقق أن الرسالة التي تم الرد عليها تخص البوت
  if (messageReply.senderID != api.getCurrentUserID()) {
    return api.sendMessage("⚠️ هذه ليست رسالة البوت.", threadID, event.messageID);
  }

  try {
    // حذف رسالة البوت
    api.unsendMessage(messageReply.messageID);
  } catch (err) {
    console.log("خطأ أثناء حذف رسالة البوت:", err);
  }
};