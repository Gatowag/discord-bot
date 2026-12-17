require('dotenv').config();
const { AttachmentBuilder, EmbedBuilder } = require('discord.js');
const { request } = require('undici');
const timestamp = require('../utils/timestamp');
const shortenDate = require('../utils/dateShorten');
const stripHTML = require('../utils/stripHTML');
const diagnostics = true;

async function apodEmbed(dateIn, rand) {

	diagnostics && console.log('DIAG  ▢  starting apod embed creation');
	try {
		let typeF = ' — today\'s post', typeC = 0x0165b3;
		const tday = new Date(timestamp().slice(0, 10));
		let dateOut;
		(!dateIn) ? (dateOut = shortenDate(tday.toISOString())) : (dateOut = `${dateIn}`);

		diagnostics && console.log('DIAG  |  date variables declared');
		diagnostics && console.log(`DIAG  |  dateIn: ${dateIn}`);
		diagnostics && console.log(`DIAG  |  rand: ${rand}`);

		if (rand) {
			diagnostics && console.log('DIAG  |  starting random date generation');
			const dStart = new Date('1995-06-16');
			const dRand = new Date(+dStart + Math.random() * (tday - dStart));
			const dISO = dRand.toISOString();
			dateOut = `${shortenDate(dISO)}`;
			typeF = ' — random date';
			typeC = 0xb65bd8;
		};
		diagnostics && console.log(`DIAG  |  dateOut: ${dateOut}`);


		diagnostics && console.log('DIAG  |  requesting NASA API info');
		const apodResponse = await request(`https://science.nasa.gov/wp-json/wp/v2/apod-basic/${dateOut}`);
		diagnostics && console.log('DIAG  |  parsing NASA API info');
		const data = await apodResponse.body.json();
		diagnostics && console.log(`DIAG  |  prepared data from ${data.date}: ${data.title}`);


		diagnostics && console.log('DIAG  |  formatting text');
		const explanation = stripHTML(data.explanation, 'convert');
		const copyright = stripHTML(data.copyright);
		const imageFile = data.hdurl.slice(data.hdurl.lastIndexOf('/') + 1);
		diagnostics && console.log(`DIAG  |  imageFile: ${imageFile}`);

		// code adapted from Raxlitude's Discord Daily NASA APOD Posts on Autocode
		// checks if `copyright` field is present in the JSON data - if, then includes `footer` field of embed to display copyright holder(s)
		if ('copyright' in data) {

			console.log(`${timestamp()} APOD  ▢  copyright found`);

			// checks if the post type is image & copyrighted
			if (data.media_type === 'image') {
				const file = new AttachmentBuilder(`${data.hdurl}`);
				const embed = new EmbedBuilder()
					.setTitle(data.title)
					.setURL(data.permalink)
					.setDescription(explanation)
					.setImage(`attachment://${imageFile}`)
					.setColor(typeC)
					.setFooter({ text: `©️ ${copyright.trim().replaceAll(' ,', ',')}\n${data.date}${typeF}` });
				// please keep this due to NASA's restrictions

				console.log(`${timestamp()} APOD  ▢  embed created with image and copyright`);
				return [embed, file];

			// sending a different message if the post is not an image & copyrighted
			} else {
				let urlClean;
				if (data.url.indexOf('youtube.com/embed') != -1) {
					const IDstart = data.url.lastIndexOf('/') + 1;
					const IDend = data.url.indexOf('?');
					if (IDend == -1) {
						urlClean = `https://youtu.be/${data.url.slice(IDstart)}`;
					} else {
						urlClean = `https://youtu.be/${data.url.slice(IDstart, IDend)}`;
					};

				} else { urlClean = data.url; };
				const embed = new EmbedBuilder()
					.setTitle(data.title)
					.setURL(data.permalink)
					.setDescription(explanation)
					.setImage(`attachment://${imageFile}`)
					.setColor(typeC)
					.addFields({
						name: 'Discord doesn\'t allow videos in rich embeds, so click through to check it out.',
						value: urlClean,
						inline: false,
					})
					.setFooter({ text: `©️ ${copyright.trim().replaceAll(' ,', ',')}\n${data.date}${typeF}` });
				// please keep this due to NASA's restrictions

				console.log(`${timestamp()} APOD  ▢  embed created w/o image but with copyright`);
				return [embed];
			}

		// checks if the post type is a video and not copyrighted
		} else if (data.media_type === 'video') {

			console.log(`${timestamp()} APOD  ▢  no copyright found, video type`);

			const embed = new EmbedBuilder()
				.setTitle(data.title)
				.setURL(data.permalink)
				.setDescription(explanation)
				.setImage(`attachment://${imageFile}`)
				.setColor(typeC)
				.addFields({
					name: 'Discord doesn\'t allow videos in rich embeds, so click through to check it out.',
					value: data.url,
					inline: false,
				})
				.setFooter({ text: `${data.date}${typeF}` });

			console.log(`${timestamp()} APOD  ▢ embed created with video placeholder but no copyright`);
			return [embed];

		// checks if the post type is an image and not copyrighted
		} else if (data.media_type === 'image') {

			console.log(`${timestamp()} APOD  ▢  no copyright found, image type`);
			const file = new AttachmentBuilder(`${data.url}`);

			const embed = new EmbedBuilder()
				.setTitle(data.title)
				.setURL(data.permalink)
				.setDescription(explanation)
				.setImage(`attachment://${imageFile}`)
				.setColor(typeC)
				.setFooter({ text: `${data.date}${typeF}` });

			console.log(`${timestamp()} APOD  |  url: ${data.url}`);
			console.log(`${timestamp()} APOD  ▢  embed created with image but no copyright`);
			return [embed, file];
		}

	} catch (error) {
		console.log(`${timestamp()} ERROR !!! APOD failed to create embed: ${error}`);
	};
}

module.exports = apodEmbed;