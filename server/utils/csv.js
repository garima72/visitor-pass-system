// Turns an array of rows (arrays) into CSV text
function toCSV(headers, rows) {
  function clean(value) {
    const text = String(value === undefined || value === null ? '' : value);
    // wrap in quotes and escape quotes inside
    return '"' + text.replace(/"/g, '""') + '"';
  }

  const lines = [headers.map(clean).join(',')];
  rows.forEach(function (row) {
    lines.push(row.map(clean).join(','));
  });
  return lines.join('\n');
}

module.exports = { toCSV };
