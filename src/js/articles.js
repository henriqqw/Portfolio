/* Local article metadata and bilingual labels. */

var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
var MONTHS_PT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

// "2026-11-03" → PT "03 NOV 2026" / EN "NOV 03, 2026"
export function formatDate(iso, lang) {
  var parts = iso.split('-');
  var month = Number(parts[1]) - 1;
  return lang === 'en'
    ? MONTHS[month] + ' ' + parts[2] + ', ' + parts[0]
    : parts[2] + ' ' + MONTHS_PT[month] + ' ' + parts[0];
}

export function readLabel(minutes, lang) {
  return lang === 'en' ? minutes + ' min read' : minutes + ' min de leitura';
}

export function articleDict(articles) {
  var dict = {};
  articles.forEach(function (a) {
    var key = 'art.' + a.id;
    dict[key + '.alt'] = a.alt;
    dict[key + '.desc'] = a.desc;
    dict[key + '.date'] = { pt: formatDate(a.date, 'pt'), en: formatDate(a.date, 'en') };
    dict[key + '.read'] = { pt: readLabel(a.readMinutes, 'pt'), en: readLabel(a.readMinutes, 'en') };
  });
  return dict;
}

