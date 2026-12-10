const Visitor = require('../models/Visitor');

// Finds a visitor by email. If not found, creates a new one.
// Used when staff invite someone or register a walk-in.
async function findOrCreateVisitor(data) {
  const email = data.email.toLowerCase().trim();

  let visitor = await Visitor.findOne({ email: email });

  if (!visitor) {
    visitor = await Visitor.create({
      name: data.name,
      email: email,
      phone: data.phone || '',
      company: data.company || '',
      idType: data.idType || '',
      idNumber: data.idNumber || '',
      photo: data.photo || '',
    });
  } else if (data.photo) {
    // visitor already exists, only update the photo if a new one came
    visitor.photo = data.photo;
    await visitor.save();
  }

  return visitor;
}

module.exports = { findOrCreateVisitor };
