module.exports.config = {
  name: "joinNoti",
  eventType: ["log:subscribe"],
  version: "1.0.2",
  credits: "Mirai Team",
  description: "ترحيب فخم بالأعضاء الجدد مع حكمة وذكر الله"
};

module.exports.run = async function({ api, event, Users }) {
  const { threadID } = event;

  // إذا الانضمام هو البوت نفسه
  if (event.logMessageData.addedParticipants.some(i => i.userFbId == api.getCurrentUserID())) {
    api.changeNickname(`[ ${global.config.PREFIX} ] • ${(!global.config.BOTNAME) ? "بوت هياتو" : global.config.BOTNAME}`, threadID, api.getCurrentUserID());
    return api.sendMessage(`[✅ تم الاتصال بنجاح]`, threadID);
  } 

  try {
    const { threadName, participantIDs } = await api.getThreadInfo(threadID);

    for (const newMember of event.logMessageData.addedParticipants) {
      const userInfo = await Users.getData(newMember.userFbId);
      const userName = newMember.fullName;

      // حكمة عشوائية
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

🕌 تذكير: اذكر الله كثيراً وقل سبحان الله والحمد لله ولا إله إلا الله والله أكبر
────────────────────────
🌟 استمتع معنا وكن من أساطير هياتو 🌟
`;

      // إرسال الرسالة
      await api.sendMessage(messageBody, threadID);
    }

  } catch (e) {
    console.error(e);
  }
};