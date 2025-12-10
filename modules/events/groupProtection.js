const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "../commands/groupProtection.json");

function loadData() {
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "{}");
  try {
    return JSON.parse(fs.readFileSync(dataFile));
  } catch (e) {
    return {};
  }
}

module.exports.config = {
  name: "groupProtection",
  eventType: ["log:thread-name", "log:thread-image", "log:user-nickname", "log:unsubscribe"],
  version: "1.0.0",
  credits: "Bot Developer",
  description: "حماية المجموعة من التغييرات"
};

module.exports.run = async function({ api, event, Users }) {
  const data = loadData();
  const id = event.threadID;

  if (!data[id]) return;

  const botID = api.getCurrentUserID();
  const author = event.author;

  if (author === botID) return;

  if (event.logMessageType === "log:thread-name" && data[id].antiName) {
    const savedName = data[id].name;
    if (savedName && savedName !== "") {
      api.setTitle(savedName, id, (err) => {
        if (!err) {
          api.sendMessage("🛡️ ممنوع تغيير اسم المجموعة - تم إرجاع الاسم", id);
        }
      });
    }
  }

  if (event.logMessageType === "log:thread-image" && data[id].antiImage) {
    api.sendMessage("🛡️ ممنوع تغيير صورة المجموعة", id);
  }

  if (event.logMessageType === "log:user-nickname" && data[id].antiNickname) {
    const participantId = event.logMessageData.participant_id;
    const savedNicknames = data[id].nicknames || {};
    const oldNickname = savedNicknames[participantId] || "";
    
    api.changeNickname(oldNickname, id, participantId, (err) => {
      if (!err) {
        api.sendMessage("🛡️ ممنوع تغيير الكنيات - تم إرجاع الكنية", id);
      }
    });
  }

  if (event.logMessageType === "log:unsubscribe" && data[id].antiLeave) {
    const userLeft = event.logMessageData.leftParticipantFbId;
    if (userLeft === botID) return;
    
    const userName = await Users.getNameUser(userLeft) || "العضو";
    api.addUserToGroup(userLeft, id, (err) => {
      if (!err) {
        api.sendMessage(`🛡️ تم إرجاع ${userName} - ممنوع المغادرة`, id);
      }
    });
  }
};
