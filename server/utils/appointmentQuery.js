// Gets the appointments list for a user with search and filters.
// Used by the appointments page and the reports page.
const Appointment = require('../models/Appointment');
const Visitor = require('../models/Visitor');
const Pass = require('../models/Pass');

async function getAppointments(user, query) {
  const filter = {};

  // each role sees only what it should
  if (user.role === 'visitor') {
    const visitor = await Visitor.findOne({ userId: user._id });
    if (!visitor) return [];
    filter.visitor = visitor._id;
  }
  if (user.role === 'employee') {
    filter.host = user._id;
  }

  // filters
  if (query.status) filter.status = query.status;
  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = new Date(query.from);
    if (query.to) filter.date.$lte = new Date(query.to);
  }

  let list = await Appointment.find(filter)
    .populate('visitor')
    .populate('host', 'name email department')
    .sort({ date: -1, createdAt: -1 });

  // search by visitor name, company, host name or purpose
  if (query.search) {
    const s = query.search.toLowerCase();
    list = list.filter(function (a) {
      const visitorName = a.visitor ? a.visitor.name.toLowerCase() : '';
      const company = a.visitor ? (a.visitor.company || '').toLowerCase() : '';
      const hostName = a.host ? a.host.name.toLowerCase() : '';
      return (
        visitorName.includes(s) ||
        company.includes(s) ||
        hostName.includes(s) ||
        a.purpose.toLowerCase().includes(s)
      );
    });
  }

  // attach the pass (if any) to each appointment
  const ids = list.map((a) => a._id);
  const passes = await Pass.find({ appointment: { $in: ids } });

  return list.map(function (a) {
    const obj = a.toObject();
    obj.pass = passes.find((p) => String(p.appointment) === String(a._id)) || null;
    return obj;
  });
}

module.exports = { getAppointments };
