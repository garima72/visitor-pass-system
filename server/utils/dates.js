// Small helpers for working with dates as "YYYY-MM-DD" strings

// today's date in the server's local time
function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + month + '-' + day;
}

// converts a date from the database to "YYYY-MM-DD"
// (appointment dates are saved as midnight UTC so this is safe)
function dateString(date) {
  return new Date(date).toISOString().slice(0, 10);
}

module.exports = { todayString, dateString };
