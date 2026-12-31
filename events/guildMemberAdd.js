const config = require("../utils/config");
const Level = require("../models/level");
const { AssignRole } = require("../utils/role");

module.exports = (client) => {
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
};
