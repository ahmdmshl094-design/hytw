module.exports.config = {
  name: "بانكاي",
  version: "1.0.0",
  hasPermssion: 1, // 1 = مشرفي المجموعة
  credits: "Mirai Team",
  description: "تاقي العب ولا رد عليو 𖤋 ͜ 𖤋",
  commandCategory: "إدارة",
  usages: "بانكاي + منشن/رد",
  cooldowns: 5
};

module.exports.run = async function({ api, event, args, Users, Threads }) {
  const { threadID, messageID, senderID, mentions, messageReply } = event;

  // تحقق إذا كنت مشرفًا أو أنت مطور/صاحب البوت
  const threadInfo = await api.getThreadInfo(threadID);
  const admins = threadInfo.adminIDs.map(item => item.id);
  if (!admins.includes(senderID)) return api.sendMessage("معليش يعب  ابقى ادمن بعد داك تعال 🐸💔", threadID, messageID);

  // تحديد الشخص المستهدف (رد أو منشن)
  let targetID = null;

  if (messageReply && messageReply.senderID) {
    targetID = messageReply.senderID;
  } else if (mentions && Object.keys(mentions).length > 0) {
    targetID = Object.keys(mentions)[0];
  } else {
    return api.sendMessage("⚠️ يجب أن ترد على رسالة الشخص أو تذكره بالمنشن!", threadID, messageID);
  }

  // كلمات حارة/مزحة
  const insults = [
    " يا لطيف تجيبو خفيف  ",
    " سلملي على مادرا",
    " زحلق يلا نقصنا عب ",
    " كنت عبا"
  ];
  const randomMsg = insults[Math.floor(Math.random() * insults.length)];

  // محاولة طرد العضو
  try {
    await api.removeUserFromGroup(targetID, threadID);
    return api.sendMessage(randomMsg, threadID);
  } catch (err) {
    return api.sendMessage("❌ لا يمكنني طرد هذا الشخص، ربما هو مشرف أو أنا لا أملك الصلاحيات.", threadID, messageID);
  }
};