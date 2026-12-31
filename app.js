const { Client, IntentsBitField, Partials } = require("discord.js");
const express = require("express");
const mongoose = require("mongoose");

const fs = require("fs");
const path = require("path");

const Egg = require("./models/egg");
const Fool = require("./models/fool");
const Level = require("./models/level");

const { SendAnnouncement } = require("./utils/announcement");
const config = require("./utils/config");
const { GetData, SaveData } = require("./utils/data");
const { AssignRole } = require("./utils/role");

const { GetLeaderboard } = require("./commands/leaderboard");

const voiceTimes = new Map();

let data = GetData();

mongoose
  .connect(config.MONGODB_URI)
  .then(() => {
    console.log("successfully connected to DB");
  })
  .catch((error) => {
    console.log("error connecting to DB", error);
  });

process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("🔌 MongoDB connection closed.");
  process.exit(0);
});

console.log("🥚 Welcome to Eggbot v0.1.6!");

const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMembers,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.GuildVoiceStates,
    IntentsBitField.Flags.MessageContent,
    IntentsBitField.Flags.GuildMessageReactions,
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.User,
  ],
});

client.once("clientReady", () => {
  console.log(`successfully logged in as ${client.user.tag}`);
});

// user roles on join
client.on('guildMemberAdd', async (member) => {
  const roles = config.ROLE_LIST;
  const chosen = roles[Math.floor(Math.random() * roles.length)];

  const role = member.guild.roles.cache.get(chosen);

  if (chosen) {
    await member.roles.add(role);
  }

  let user = await Level.findOne({
    server: member.guild.id,
    user: member.id
  });

  if (!user) {
    user = new Level({
      server: member.guild.id,
      user: member.id
    });

    user.save();

    return;
  };

  let level = null;
  for (const i of config.LEVEL_LIST) {
    if (i <= user.level)
      level = i;
  }

  if (!level) return;

  await AssignRole(member, level);
});

// hope and f is for furret (message memes)
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  if (message.content.toLowerCase().includes("hope")) {
    await message.reply({
      content: "6/6/19 Never Forget 🦝",
      allowedMentions: { parse: [] }
    });
  }

  if (message.content.toLowerCase() === 'f') {
    await message.reply({
      content: "is for <a:FurretWalk:750197791459901492>",
      allowedMentions: { parse: [] }
    });
  }
})

// message xp
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  if (message.member.voice.channelId && !message.member.voice.selfMute) return;

  if (config.NO_EXP_CHANNEL_ID_LIST.includes(message.channelId)) return;

  messageServer = message.guild.id;
  messageUser = message.author.id;

  let user = await Level.findOne({
    server: messageServer,
    user: messageUser
  });

  if (!user) {
    user = new Level({
      server: messageServer,
      user: messageUser,
      xp: 0,
      level: 0,
      last: 0
    });
  }

  const cooldown = 60000;
  const now = Date.now();

  if (now - user.last < cooldown) return;

  const addXP = Math.floor(Math.random() * 15) + 10;
  user.xp += addXP;
  user.last = now;

  // https://github.com/Mee6/Mee6-documentation/blob/master/docs/levels_xp.md
  const neededXP = 5 * (user.level ** 2) + 50 * user.level + 100;
  if (user.xp >= neededXP) {
    user.level += 1;
    user.xp -= neededXP;

    message.channel.send(`Happy Birthday ${message.author}! You just reached **level ${user.level}** ! 🎉🎊🎉`);
    await SendAnnouncement(client, message, user.level);
    await AssignRole(message.member, user.level);
  }

  await user.save();
})

// xp leaderboard
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const match = message.content.match(/^!l[^\s]*$/i);

  if (!match) return;

  const leaderboard = await GetLeaderboard(message);
  message.channel.send(leaderboard);
})

// personal rank
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const match = message.content.match(/^!r[^\s]*$/i);

  if (!match) return;

  let user = await Level.findOne({
    server: message.guild.id,
    user: message.author.id
  });

  if (!user) return;

  const stripEmojis = (str) => str.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "");
  const name = stripEmojis(message.member.displayName);

  const neededXP = 5 * (user.level ** 2) + 50 * user.level + 100;
  const percentage = (100 * user.xp / neededXP).toFixed(2);

  const rank = `\`\`\`${name} | Level ${user.level} | ${user.xp} / ${neededXP} (${percentage}%)\`\`\``;

  await message.reply({
    content: rank,
    allowedMentions: { parse: [] }
  });
})

// !commands
// TODO: Make this look nicer
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const match = message.content.match(/^!c[^\s]*$/i);

  if (!match) return;

  const commands = [
    "```Commands:\n",
    "!c[ommands]          - Displays all available commands",
    "!l[eaderboard]       - Displays the server's top 20 users",
    "!r[ank]              - Displays your level and XP progress",
    "!c[elsius] <n>       - Converts <n>°F to °C",
    "!f[ahrenheit] <n>    - Converts <n>°C to °F",
    "```"
  ].join("\n");

  await message.reply({
    content: commands,
    allowedMentions: { parse: [] }
  });
})


// egg counter
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;
  const triggers = ["egg", "🥚", "🪺", "🍆"];

  if (triggers.some((word) => message.content.toLowerCase().includes(word))) {
    try {
      const today = new Date();

      const month = today.getMonth();
      const day = today.getDate();

      let inc = 1;

      if (month === 11) {
        if (day === 25) inc = 2;
        else if (day < 25) inc = -1;
      }

      const updatedEgg = await Egg.findOneAndUpdate(
        { server: message.guild.id },
        {
          $inc: { count: inc },
          $setOnInsert: {
            server: message.guild.id,
          },
        },
        {
          new: true,
          upsert: true,
        },
      );

      let content = `Egg counter ${inc > 0 ? "increased" : "decreased"}! Total: ${updatedEgg.count}`;

      if (month === 11) {
        if (day === 25) content =
          `I stole your eggs. I stole them because I thought it would fix something from the past. But it didn’t.\n(${content})`;
        else if (day < 25) content =
          `I am the Grinch that stole... eggs!\n(${content})`;
      }

      await message.reply({
        content: content,
        allowedMentions: { parse: [] }
      });
    } catch (error) {
      console.log("Error updating", error);
    }
  }
});

// april fools
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const today = new Date();
  if (today.getDate() !== 1 || today.getMonth() !== 3) return;

  const aprilFoolsTriggers = ["the", "of", "in", "and", "john"];
  let updates = {};
  let needUpdate = false;

  for (const word of aprilFoolsTriggers) {
    if (message.content.toLowerCase().includes(word)) {
      updates[`counts.${word}`] = 1;
      needUpdate = true;
    }
  }

  if (!needUpdate) return;

  try {
    const updatedFools = await Fool.findOneAndUpdate(
      { server: message.guild.id },
      {
        $inc: updates,
        $setOnInsert: { server: message.guild.id }
      },
      { new: true, upsert: true }
    );

    for (const [key, value] of Object.entries(updates)) {
      if (value > 0) {
        const word = key.replace(/^counts\./, "");
        const titleWord = word.charAt(0).toUpperCase() + word.slice(1);

        await message.reply({
          content: `${titleWord} counter increased! Total: ${updatedFools.counts.get(word)}`,
          allowedMentions: { parse: [] }
        });
      }
    }
  } catch (error) {
    console.log("Error updating", error);
  }
});

// celsius and fahrenheit converter
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const conversions = {
    celsius: {
      from: "F",
      to: "C",
      convert: (value) => (value - 32) / 1.8
    },
    fahrenheit: {
      from: "C",
      to: "F",
      convert: (value) => value * 1.8 + 32
    }
  };

  const match = message.content.match(/^!([cf])[^\s]*\s+(-?(?:\d+(?:\.\d*)?|\.\d+))$/i);

  if (!match) return;

  const [, unit, strValue] = match;
  const key = unit.toLowerCase() === "c" ? "celsius" : "fahrenheit";
  const conversion = conversions[key];

  const value = Number(strValue);
  const converted = Math.round(conversion.convert(value) * 100) / 100;

  await message.reply({
    content: `${value}°${conversion.from} == ${converted}°${conversion.to}`,
    allowedMentions: { parse: [] }
  });
});

// monthly pfp updater
client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const cooldown = 30 * 60 * 1000; // 30 min cooldown

  const today = new Date();
  const month = today.getMonth() + 1; // zero-indexed
  const now = Date.now();

  if (month === Number(data.avatarMonth)) return;
  if (now - Number(data.avatarLastAttempt) < cooldown) return;

  data.avatarLastAttempt = now;
  SaveData(data);

  let avatarPath = path.join(__dirname, 'avatars', `${month}.png`);

  if (!fs.existsSync(avatarPath))
    avatarPath = path.join(__dirname, 'avatars', '0.png');

  try {
    await client.user.setAvatar(avatarPath);

    data.avatarMonth = month;
    SaveData(data);
  } catch (error) {
    console.log("failed to update avatar");
  }
});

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

const app = express();

app.get("/health", (req, res) => {
  const mongoHealth = mongoose.connection.readyState === 1;
  const discordHealth = client.isReady();

  if (mongoHealth && discordHealth) {
    return res.status(200).json({
      status: "healthy"
    });
  }

  return res.status(503).json({
    status: "unhealthy",
    mongo: mongoHealth,
    discord: discordHealth
  });
});

app.listen(3000, () => {
  console.log("Health server live on port 3000");
})

client
  .login(config.TOKEN)
  .catch((error) => console.error("failed to log in:", error));
