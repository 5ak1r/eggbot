const GuildMemberAdd = require("./guildMemberAdd");
const MessageCreate = require("./messageCreate");
const MessageReactionAdd = require("./messageReactionAdd");
const Ready = require("./ready");
const VoiceStateUpdate = require("./voiceStateUpdate");

module.exports = (client) => {
  GuildMemberAdd(client);
  MessageCreate(client);
  MessageReactionAdd(client);
  Ready(client);
  VoiceStateUpdate(client);
}
