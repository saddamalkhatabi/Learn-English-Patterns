const fs = require('node:fs');
const path = require('node:path');
const illustrations = require('../../content/curriculum/illustrations.json');

const flags = new Map(['egypt', 'yemen'].map(country => {
 const file = path.resolve(__dirname, '../../content/curriculum/flags', country + '.svg');
 const image = fs.readFileSync(file).toString('base64');
 return [country, '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="61" viewBox="0 0 100 74">'+
  '<image x="5" y="7" width="90" height="60" href="data:image/svg+xml;base64,'+image+'"/></svg>'];
}));

module.exports = Object.fromEntries(Object.entries(illustrations).map(([lessonId, cards]) => [lessonId,cards.map(card => {
 if (!card.flag) return card;
 const svg = flags.get(card.flag);
 if (!svg) throw Error('Unknown flag in ' + lessonId + ': ' + card.flag);
 return {label:card.label, svg};
})]));
