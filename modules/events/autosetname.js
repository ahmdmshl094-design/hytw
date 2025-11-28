module.exports.config = {
  name: "autosetname",
  eventType: ["log:subscribe"],
  version: "1.0.4",
  credits: "D-Jukie",
  description: "تعيين كنية مؤقتة تلقائيًا للأعضاء الجدد بأسلوب أسطوري"
};

module.exports.run = async function({ Threads, api, event, Users }) {
  const { createReadStream, readdirSync } = global.nodemodule["fs-extra"];
  const { join } = global.nodemodule["path"];
  const { threadID } = event;

  const moment = require("moment-timezone");
  var timeNow = moment.tz("Asia/Ho_Chi_Minh").format("HH:mm:ss || D/MM/YYYY");

  var day = moment.tz('Asia/Ho_Chi_Minh').format('dddd');
  const daysAr = { 
    'Sunday': 'الأحد',
    'Monday': 'الإثنين',
    'Tuesday': 'الثلاثاء',
    'Wednesday': 'الأربعاء',
    'Thursday': 'الخميس',
    'Friday': 'الجمعة',
    'Saturday': 'السبت'
  };
  day = daysAr[day] || day;

  var memJoin = event.logMessageData.addedParticipants.map(info => info.userFbId);

  for (let idUser of memJoin) {
    const { readFileSync } = global.nodemodule["fs-extra"];
    const pathData = join("./modules/commands","cache","data", "autosetname.json");
    var dataJson = JSON.parse(readFileSync(pathData, "utf-8"));
    var thisThread = dataJson.find(item => item.threadID == threadID) || { threadID, nameUser: [] };
    if (thisThread.nameUser.length == 0) return;

    var setName = thisThread.nameUser[0];
    await new Promise(resolve => setTimeout(resolve, 1000));
    var nameInfo = await api.getUserInfo(idUser);
    var nameUser = nameInfo[idUser].name;

    // تعيين الكنية مع رسالة أسطورية
    api.changeNickname(`⚔ ${setName} ${nameUser} ⚔`, threadID, idUser);
  }

  const pathGif = join(__dirname, "cache", "autosetname","randomgif");
  const gifFiles = readdirSync(pathGif);
  let gifPath = join(pathGif, "autosetname.mp3");
  if (gifFiles.length != 0) {
    gifPath = join(pathGif, `${gifFiles[Math.floor(Math.random() * gifFiles.length)]}`);
  }

  const messageBody = `
✨🏰 ◈ 『 ترحيب الأبطال الجدد 』 ◈ 🏰✨
────────────────────────────
👑 مرحباً بك في ميدان الأبطال!
⚔ تم تعيين كنيتك المؤقتة بنجاح
────────────────────────────
📅 اليوم: ${day}
⏰ الوقت: ${timeNow}
────────────────────────────
🌟 استمتع معنا وكن من أساطير هياتو 🌟
`;

  return api.sendMessage({
    body: messageBody,
    attachment: createReadStream(gifPath)
  }, threadID, event.messageID);
};