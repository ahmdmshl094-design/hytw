module.exports.config = {
  name: "طلباتي",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "مطور",
  description: "عرض قائمة المجموعات المعلقة في انتظار الموافقة",
  commandCategory: "المطور",
  usages: "طلباتي",
  cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID } = event;
  
  try {
    const fs = require("fs-extra");
    const pendingFile = __dirname + "/cache/data/pendingThreads.json";
    
    if (!fs.existsSync(pendingFile)) {
      return api.sendMessage("✅ لا توجد طلبات معلقة", threadID, messageID);
    }
    
    const pendingThreads = JSON.parse(fs.readFileSync(pendingFile));
    const pending = Object.values(pendingThreads).filter(t => !t.approved);
    
    if (pending.length === 0) {
      return api.sendMessage("✅ لا توجد طلبات معلقة", threadID, messageID);
    }
    
    let msg = "⏳ *المجموعات المعلقة*\n\n";
    const threadIds = [];
    
    pending.forEach((thread, index) => {
      msg += `${index + 1}. ${thread.name}\n`;
      msg += `   🆔 ${thread.id}\n`;
      msg += `   📅 ${new Date(thread.addedDate).toLocaleDateString('ar-SA')}\n\n`;
      threadIds.push(thread.id);
    });
    
    msg += "💬 رد برقم المجموعة المراد الموافقة عليها";
    
    api.sendMessage(msg, threadID, (err, data) => {
      global.client.handleReply.push({
        name: this.config.name,
        author: event.senderID,
        messageID: data.messageID,
        threadIds: threadIds,
        pendingThreads: pending,
        type: "approvePending"
      });
    }, messageID);
    
  } catch (error) {
    api.sendMessage("❌ حدث خطأ: " + error.message, threadID, messageID);
  }
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (parseInt(event.senderID) !== parseInt(handleReply.author)) return;

  const { threadID, messageID, body } = event;
  const choice = parseInt(body.trim());

  try {
    if (isNaN(choice) || choice < 1 || choice > handleReply.threadIds.length) {
      return api.sendMessage("❌ اختر رقم صحيح من القائمة", threadID, messageID);
    }

    const approvedThreadId = handleReply.threadIds[choice - 1];
    const approvedThread = handleReply.pendingThreads[choice - 1];

    const fs = require("fs-extra");
    const pendingFile = __dirname + "/cache/data/pendingThreads.json";
    const pendingThreads = JSON.parse(fs.readFileSync(pendingFile));
    
    pendingThreads[approvedThreadId].approved = true;
    fs.writeFileSync(pendingFile, JSON.stringify(pendingThreads, null, 2));

    api.sendMessage(`✅ تم الموافقة على المجموعة: ${approvedThread.name}`, threadID, messageID);
    api.sendMessage(`🎉 تمت الموافقة على المجموعة!\nالبوت سيعمل الآن بشكل طبيعي 🚀`, approvedThreadId);

  } catch (error) {
    api.sendMessage("❌ خطأ: " + error.message, threadID, messageID);
  }
};
