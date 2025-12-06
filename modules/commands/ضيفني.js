module.exports.config = {
  name: "ضيفني",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "خالد مشعل",
  description: "إضافة المطور إلى مجموعة معينة",
  commandCategory: "المطور",
  usages: "",
  cooldowns: 5
};

module.exports.handleReply = async function({ api, event, handleReply }) {
  if (String(event.senderID) !== String(handleReply.author)) return;
  const { body, threadID, messageID } = event;
  const developerID = "61579001370029";
  
  if (isNaN(body)) {
    return api.sendMessage("❯ يرجى إدخال رقم صالح", threadID, messageID);
  }
  
  const index = parseInt(body);
  
  if (index <= 0 || index > handleReply.groups.length) {
    return api.sendMessage(`❯ ${index} رقم غير صالح، يرجى اختيار رقم من 1 إلى ${handleReply.groups.length}`, threadID, messageID);
  }
  
  const selectedGroup = handleReply.groups[index - 1];
  
  try {
    api.unsendMessage(handleReply.messageID);
    await api.addUserToGroup(developerID, selectedGroup.threadID);
    return api.sendMessage(`✅ تم إضافتك بنجاح إلى المجموعة:\n📝 ${selectedGroup.name}`, threadID, messageID);
  } catch (error) {
    return api.sendMessage(`❌ حدث خطأ أثناء الإضافة: ${error.message || "خطأ غير معروف"}`, threadID, messageID);
  }
};

module.exports.run = async function({ api, event }) {
  const { threadID, messageID, senderID } = event;
  const developerID = "61579001370029";
  const commandName = this.config.name;
  
  if (String(senderID) !== developerID) {
    return api.sendMessage("❌ هذا الأمر مخصص للمطور فقط", threadID, messageID);
  }
  
  try {
    var inbox = await api.getThreadList(100, null, ["INBOX"]) || [];
  } catch (e) {
    return api.sendMessage("❯ لا يمكن الحصول على قائمة المجموعات", threadID, messageID);
  }
  
  const groups = inbox.filter(group => group.isGroup && group.isSubscribed);
  
  if (groups.length === 0) {
    return api.sendMessage("❯ لا توجد مجموعات حالياً", threadID, messageID);
  }
  
  var msg = "📋 قائمة المجموعات المتاحة:\n\n";
  var index = 1;
  
  for (const group of groups) {
    const memberCount = group.participantIDs ? group.participantIDs.length : "غير معروف";
    msg += `${index}. ${group.name || "بدون اسم"}\n   👥 الأعضاء: ${memberCount}\n\n`;
    index++;
  }
  
  msg += `\n📝 إجمالي المجموعات: ${groups.length}\n`;
  msg += `\n❯ رد برقم المجموعة لإضافتك إليها`;
  
  return api.sendMessage(msg, threadID, (error, info) => {
    global.client.handleReply.push({
      name: commandName,
      messageID: info.messageID,
      author: senderID,
      groups: groups
    });
  }, messageID);
};
