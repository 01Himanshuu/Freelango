const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false }).then(async () => {
  const schema = new mongoose.Schema({}, { strict: false, timestamps: true });
  let F;
  try { F = mongoose.model('FreelancerDbg'); } 
  catch { F = mongoose.model('FreelancerDbg', schema, 'freelancers'); }

  const all   = await F.find({}).limit(3).select('title isAvailable hourlyRate skills').lean();
  console.log('Total docs returned:', all.length);
  console.log('First doc:', JSON.stringify(all[0], null, 2));

  const avail = await F.find({ isAvailable: true }).countDocuments();
  console.log('isAvailable:true count:', avail);

  const dev   = await F.find({ title: { $regex: 'developer', $options: 'i' } }).select('title').lean();
  console.log('Title regex "developer":', dev.length, dev.map(d => d.title));

  const react = await F.find({ skills: { $elemMatch: { $regex: 'React', $options: 'i' } } }).select('title skills').lean();
  console.log('Skills elemMatch "React":', react.length);

  await mongoose.disconnect();
  process.exit(0);
}).catch(e => { console.error(e.message); process.exit(1); });
