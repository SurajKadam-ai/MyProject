const db = require('../database/db.json');

console.log('Candidate Code Coverage Report');
console.log('================================\n');
console.log('Total candidates in database:', db.candidates.length);
console.log('Candidates with candidate_code:', db.candidates.filter(c => c.candidate_code).length);
console.log('Candidates without candidate_code:', db.candidates.filter(c => !c.candidate_code).length);

console.log('\nSample candidates with codes:');
db.candidates.filter(c => c.candidate_code).slice(0, 10).forEach(c => {
  console.log(`  ${c.candidate_code} - ${c.firstName} ${c.lastName}`);
});

console.log('\nSample candidates WITHOUT codes:');
db.candidates.filter(c => !c.candidate_code).slice(0, 10).forEach(c => {
  console.log(`  [NO CODE] - ${c.firstName} ${c.lastName} (${c.email})`);
});