function shortenDate(t) {
	let y = t.slice(2, 4);
	let m = t.slice(5, 7);
	let d = t.slice(8, 10);
	let yymmdd = y + m + d;

	return yymmdd;
}

module.exports = shortenDate;