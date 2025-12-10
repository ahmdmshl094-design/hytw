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

module.exports.run = async function ({ api, event, Threads }) {
  const { threadID, messageID, senderID } = event;
  
  let msg = "⚙️ *إعدادات حماية المجموعة*\n\n";
  msg += "1️⃣ منع تغير الكنيات\n";
  msg += "2️⃣ منع المغادرة\n";
  msg += "3️⃣ منع تغير اسم المجموعة\n";
  msg += "4️⃣ منع تغيير صورة المجموعة\n\n";
  msg += "رد برقم الحماية التي تريد تفعيلها/تعطيلها 🔐";

  api.sendMessage(msg, threadID, (err, data) => {
    global.client.handleReply.push({
      name: this.config.name,
      author: senderID,
      messageID: data.messageID,
      type: "settings"
    });
  }, messageID);
};

module.exports.handleReply = async function ({ api, event, args, Threads, handleReply }) {
