module.exports = (client) => {
  client.once("clientReady", () => {
    console.log(`successfully logged in as ${client.user.tag}`);
  });
};
