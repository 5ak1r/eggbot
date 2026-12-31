const config = require("../utils/config")

module.exports = (client) => {
  // blue heart reactions
  client.on("messageReactionAdd", async (reaction, user) => {
    try {
      if (reaction.partial) await reaction.fetch();
      if (reaction.message.partial) await reaction.message.fetch();

      if (reaction.emoji.name !== "💙" && reaction.emoji.name !== config.EVIL_BLUE_NAME) return;

      const special = await reaction.message.guild.members.fetch(config.USER_ID);

      let channel;
      if (user.id !== config.USER_ID) {
        channel = await client.channels.fetch(config.BOT_CHANNEL_ID);

        await channel.send(`Sorry ${user}, only ${special.displayName} can grant blue hearts to users`);
        await reaction.users.remove(user.id);
        return;
      }

      channel = await client.channels.fetch(config.HEART_CHANNEL_ID);

      const author = await reaction.message.guild.members.fetch(reaction.message.author.id);

      let msg;
      if (reaction.emoji.name === "💙") {
        msg = `${author} achieved a Blue Heart for the following message: ${reaction.message.url}
          ${reaction.message.attachments.size ? reaction.message.attachments.first().url : ``}`
          .replace(/\s*\n\s*/g, " ");
      } else {
        msg = `${author} received an anti-Blue heart for the following message: ${reaction.message.url}
          ${reaction.message.attachments.size ? reaction.message.attachments.first().url : ``}. How shameful. <:stinky:1541178573317079060>`
          .replace(/\s*\n\s*/g, " ");
      }
      await channel.send(msg);
    }

    catch (error) {
      if (error.code === 10007) {
        const msg = `Unknown Member achieved a Blue Heart for the following message: ${reaction.message.url}
          ${reaction.message.attachments.size ? reaction.message.attachments.first().url : ``}`.replace(/\s*\n\s*/g, " ");

        const channel = await client.channels.fetch(config.HEART_CHANNEL_ID);

        await channel.send(msg);
        return;
      }

      console.error(error);
    }
  });
};
