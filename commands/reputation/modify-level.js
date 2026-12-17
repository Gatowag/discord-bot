const { SlashCommandBuilder } = require('discord.js');
const Level = require('../../models/levelStructure');
const levelScaling = require('../../utils/levelScaling');
const timestamp = require('../../utils/timestamp');

module.exports = {
	deleted: false,
	data: new SlashCommandBuilder()
		.setName('modify-level')
		.setDescription('Change a user\'s reputation level.')
		.addUserOption(option =>
			option
				.setName('user')
				.setDescription('the user whose level you\'re changing')
				.setRequired(true))
		.addNumberOption((option) =>
			option
				.setName('amount')
				.setDescription('how many levels you want to grant or revoke')
				.setRequired(true)),

	async execute(interaction) {
		const userVal = interaction.options.get('user').value;
		const userName = await interaction.guild.members.fetch(userVal);
		const amount = interaction.options.get('amount').value;
		const u = interaction.member.displayName;

		const roleIDs = [
			// 0: sentient being
			'747990765409402960',
			// 1: local dignitary
			'747991758453080185',
			// 2: planetary diplomat
			'777788958251155497',
			// 3: galactic ambassador
			'777789109191835678',
			// 4: interdimensional explorer
			'777790027525652480',
		];

		const query = {
			userId: userVal,
			guildId: interaction.guild.id,
		};

		try {

			const level = await Level.findOne(query);
			const oldLvl = level.level;

			if (level) {
				level.rep = 1;
				level.level += amount;

				const newLvl = level.level;

				if (oldLvl < 5 && newLvl < 5) {
					const oldRole = interaction.guild.roles.cache.get(roleIDs[oldLvl]);
					const newRole = interaction.guild.roles.cache.get(roleIDs[level.level]);

					userName.roles.add(newRole);
					userName.roles.remove(oldRole);
				};

				interaction.reply({
					content: `You've modified ${userName}'s reputation level from ${oldLvl} to ${oldLvl + amount}. Their progress is set to: ${level.rep}/${levelScaling(level.level)}`,
					ephemeral: false,
				});
				console.log(`${timestamp()} REP MOD ___ ${u} modified ${userName.displayName}'s rep level from ${oldLvl} to ${level.level}. Their progress is set to: ${level.rep}/${levelScaling(level.level)}`);

				await level.save().catch((e) => {
					console.log(`${timestamp()} ERROR >!< couldn't adjust ${userName.displayName}'s reputation level: ${e}`);
					return;
				});

			// if (!level)
			} else {
				console.log(`${timestamp()} DATABASE ___ creating new entry for ${u}`);

				const newLevel = new Level({
					userId: userVal,
					guildId: interaction.guild.id,
					rep: 1,
					level: amount,
				});

				await newLevel.save();

				interaction.reply({
					content: `${userName} has been initialized in the database and you've modified their reputation level from 1 to ${amount}. Their progress is set to 1/${levelScaling(level.level)}`,
					ephemeral: false,
				});
				console.log(`${timestamp()} REP MOD ___ ${u} modified ${userName.displayName}'s rep level from ${oldLvl} to ${level.level}. Their progress is set to: ${level.rep}/${levelScaling(level.level)}`);
			}
		} catch (error) {
			console.log(`${timestamp()} ERROR >!< couldn't adjust ${userName.displayName}'s reputation level: ${error}`);
		}
	},
};