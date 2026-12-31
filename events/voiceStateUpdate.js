const Level = require("../models/level");
const config = require("../utils/config");

const voiceTimes = new Map();

module.exports = (client) => {
  // xp gain for voice activity
  client.on("voiceStateUpdate", async (oldState, newState) => {
    const channelServer = oldState.guild.id;

    const getUsers = (channel) => {
      if (!channel) return [];
      return channel.members.filter(m => !m.user.bot);
    }

    const isActive = (state) => {
      return !(
        state.selfMute ||
        state.serverMute ||
        state.selfDeaf ||
        state.serverDeaf
      );
    };

    const updateUserXP = async (id) => {
      const joined = voiceTimes.get(id);
      if (!joined) return;

      const minutes = (Date.now() - joined) / 60000;

      let user = await Level.findOne({
        server: channelServer,
        user: id
      });

      if (!user) {
        user = new Level({
          server: channelServer,
          user: id
        });
      }

      let xpToGain = Math.floor((10 + Math.random() * 10) * minutes);

      const neededXP = 5 * (user.level ** 2) + 50 * user.level + 100;
      if (user.xp + xpToGain < neededXP * 0.7) user.xp += xpToGain;

      await user.save();
    };

    const handleLeave = async (state) => {
      if (!state.channel) return;

      const users = getUsers(state.channel);
      const size = users.size;

      await updateUserXP(state.id);

      if (size === 1) {
        const lastUserId = users.first().id;
        await updateUserXP(lastUserId);
      }
    };

    const handleJoin = (state) => {
      const users = getUsers(state.channel);
      const size = users.size;

      if (size < 2) return;

      if (size === 2) {
        users.forEach(member => {
          voiceTimes.set(member.id, Date.now());
        });
      } else {
        voiceTimes.set(state.id, Date.now());
      }
    };

    if (oldState.channelId) await handleLeave(oldState);
    if (newState.channelId) handleJoin(newState);

    // cannot gain xp if muted or deafened
    const wasActive = isActive(oldState);
    const nowActive = isActive(newState);

    // temporary treat them as leaving
    if (wasActive && !nowActive) await handleLeave(oldState);
    if (nowActive && !wasActive) handleJoin(newState);
  });

  // add and remove role when someone joins and leaves a voice channel
  client.on("voiceStateUpdate", async (oldState, newState) => {
    const role = newState.guild.roles.cache.get(config.MUTE_GANG_ROLE);
    if (!role) return;

    if (!oldState.channelId && newState.channelId) {
      await newState.member.roles.add(role);
    }

    if (oldState.channelId && !newState.channelId) {
      await oldState.member.roles.remove(role);
    }
  });
};
