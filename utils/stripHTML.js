function stripHTML(x, type) {
	let output = x;

	// converts HTML links to markdown links
	if (type == "convert") {
		let patternURL = "(?<=<a href=\").*?(?=\">)";
		let patternLink = "(?<=\">).*?(?=</a>)";
		let allURLs = Array.from(x.matchAll(patternURL));
		let allLinks = Array.from(x.matchAll(patternLink));
		let fullTags = Array.from(x.matchAll(/<a\b[^>]*>(.*?)<\/a>/gs));

		for (i = 0; i < fullTags.length; i++) {
			let p = fullTags[i][0];
			let l = allLinks[i];
			let u = allURLs[i];
			output = output.replaceAll(p, "[" + l + "]" + "(" + u + ")");
		}
	}

	// strips out html tags
	output = output.replace(/<[^>]*>?/gm, '');

	// strips out unnecessary field text
	output = output.replace(/Explanation: /, "");
	output = output.replaceAll(/" target="_blank/gs, "");
	output = output.replace(/Tomorrow's picture: .*/, "");
	output = output.replace(/Credit &amp; /, "");
	output = output.replace(/Credit: /, "");
	output = output.replace(/Copyright: /, "");

	return output;
}

module.exports = stripHTML;