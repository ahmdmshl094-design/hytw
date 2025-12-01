module.exports.config = {
  name: "المطور",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ChatGPT",
  description: "عرض نبذة عن مطور البوت",
  commandCategory: "معلومات",
  usages: "",
  cooldowns: 3
};

module.exports.run = async ({ api, event }) => {
  const message = `
╔════════ ❀•°❀°•❀ ════════╗
         ✨👑 𝙼𝚄𝙳𝙴𝚁 𝙱𝙾𝚃 👑✨
╚════════ ❀•°❀°•❀ ════════╝

🌟 *الاســم:*  𖤐 خالد مشعل 𖤐  
🎯 *العمر:*  16–17  
🌐 *حساب المطور:*  
( https://www.facebook.com/profile.php?id=61579001370029 )

💛 *دعواتكم لي بالنجاح والتوفيق* 💛

╔═══════════════╗
     ⚡ بــوت خــاص بالمــطــور ⚡
╚═══════════════╝
`;
  
  return api.sendMessage(message, event.threadID, event.messageID);
};