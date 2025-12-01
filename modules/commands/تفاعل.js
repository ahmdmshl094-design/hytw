module.exports.config = {
  name: "تفاعل",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ChatGPT",
  description: "عرض قائمة المتفاعلين في المجموعة مع عدد رسائلهم",
  commandCategory: "المجموعة",
  usages: "",
  cooldowns: 5
};

module.exports.run = async ({ api, event }) => {
  const threadID = event.threadID;

  // جلب معلومات المجموعة
  api.getThreadInfo(threadID, (err, info) => {
    if (err) return api.sendMessage("حدث خطأ في جلب معلومات المجموعة!", threadID);

    const msgs = info.messageCount; 
    const participants = info.userInfo;

    // إذا النظام لا يدعم الرسائل المجمعة
    if (!info.participantIDs) {
      return api.sendMessage("لا يمكنني حساب التفاعل في هذه المجموعة.", threadID);
    }

    // تجميع البيانات
    let list = [];
    for (let user of participants) {
      list.push({
        name: user.name,
        id: user.id,
        count: user.messageCount || 0
      });
    }

    // ترتيب حسب عدد الرسائل
    list.sort((a, b) => b.count - a.count);

    // إعداد الرسالة
    let msg = "📊 قائمة المتفاعلين في المجموعة:\n\n";
    list.forEach((u, i) => {
      msg += `🔥 ${i + 1}. ${u.name}\n📨 الرسائل: ${u.count}\n\n`;
    });

    api.sendMessage(msg, threadID);
  });
};