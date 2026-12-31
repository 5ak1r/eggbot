const { Client, IntentsBitField, Partials } = require("discord.js");
const express = require("express");
const mongoose = require("mongoose");

const RegisterEvents = require("./events")
RegisterEvents(client);

const config = require("./utils/config");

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
