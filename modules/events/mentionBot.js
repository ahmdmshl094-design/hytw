module.exports.config = {
  name: "mentionBot",
  eventType: ["message"],
  version: "1.0.0",
  credits: "Bot Developer",
  description: "الرد عند ذكر اسم البوت"
};

module.exports.run = async function({ api, event }) {
  const { body, threadID, messageID, senderID } = event;
  
  if (!body) return;
  
  const botID = api.getCurrentUserID();
  if (senderID === botID) return;
  
  const botName = "هياتو";
  
  if (body.includes(botName)) {
    return api.sendMessage("احكي مظ عايز ايه •-•؟", threadID, messageID);
  }
};
