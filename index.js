require('dotenv').config({ quiet: true });
const { Client, Collection, Events, GatewayIntentBits, MessageFlags, IntentsBitField } = require('discord.js');
const { token } = require('./config.json');
const mongoose = require('mongoose');
const fs = require('node:fs');
const path = require('path');

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		IntentsBitField.Flags.Guilds,
		IntentsBitField.Flags.GuildMembers,
		IntentsBitField.Flags.GuildMessages,
		IntentsBitField.Flags.GuildMessageReactions,
		IntentsBitField.Flags.MessageContent,
	],
});

client.commands = new Collection();

const commandFoldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(commandFoldersPath);

for (const folder of commandFolders) {
	const commandsPath = path.join(commandFoldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
		} else {
			console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}
}

const eventsFoldersPath = path.join(__dirname, 'events');
const eventsFolders = fs.readdirSync(eventsFoldersPath);

for (const folder of eventsFolders) {
	const eventsPath = path.join(eventsFoldersPath, folder);
	const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));

	for (const file of eventFiles) {
		const filePath = path.join(eventsPath, file);
		const event = require(filePath);
		if (event.once) {
			client.once(event.name, (...args) => event.execute(...args));
		} else {
			client.on(event.name, (...args) => event.execute(...args));
		}
	}
}

(async () => {
	// timestamp logging variables
	const timezoneOffset = -6;
	const dBase = new Date();
	dBase.setHours(dBase.getHours() + timezoneOffset);
	const d = dBase.toISOString();
	const timestamp = `${d.slice(0, 10)} | ${d.slice(11, 19)} |`;

	try {
		await mongoose.connect(process.env.MONGODB_URI);
		console.log(`\n${timestamp} BOOT  ▢  Successfully connected to database.`);

		client.login(process.env.TOKEN);
		console.log(`${timestamp} BOOT  |  Successfully logged in to Discord.`);

	} catch (error) {
		console.log(`${timestamp} ERROR >!< Couldn't log in properly: ${error}`);
	}
})();
