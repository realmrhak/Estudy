const bcrypt = require('bcryptjs');
const { collection } = require('./config/db');

const CATEGORIES = [
  { name: 'General Knowledge', icon: 'GK', color: '#6366F1', description: 'Trivia from around the world' },
  { name: 'Science', icon: 'SC', color: '#8B5CF6', description: 'Physics, chemistry, biology and beyond' },
  { name: 'Mathematics', icon: 'MA', color: '#F59E0B', description: 'Numbers, logic and problem solving' },
  { name: 'Programming', icon: 'PR', color: '#EC4899', description: 'Algorithms, languages and CS basics' },
  { name: 'History', icon: 'HI', color: '#14B8A6', description: 'World history and civilizations' },
  { name: 'Geography', icon: 'GE', color: '#0EA5E9', description: 'Countries, capitals and landmarks' },
];

const QUESTIONS = {
  'General Knowledge': [
    { text: 'What is the capital of Japan?', options: ['Seoul', 'Beijing', 'Tokyo', 'Bangkok'], correctIndex: 2, difficulty: 'easy' },
    { text: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], correctIndex: 1, difficulty: 'easy' },
    { text: 'How many continents are there on Earth?', options: ['5', '6', '7', '8'], correctIndex: 2, difficulty: 'easy' },
    { text: 'Who wrote the play "Romeo and Juliet"?', options: ['Charles Dickens', 'William Shakespeare', 'Mark Twain', 'Jane Austen'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctIndex: 3, difficulty: 'medium' },
    { text: 'Which year did World War II end?', options: ['1942', '1945', '1948', '1939'], correctIndex: 1, difficulty: 'medium' },
    { text: 'What is the currency of the United Kingdom?', options: ['Euro', 'Pound Sterling', 'Dollar', 'Franc'], correctIndex: 1, difficulty: 'medium' },
    { text: 'What is the smallest country in the world?', options: ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], correctIndex: 1, difficulty: 'hard' },
    { text: 'Who painted the Mona Lisa?', options: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo'], correctIndex: 2, difficulty: 'hard' },
    { text: 'In which year did the Berlin Wall fall?', options: ['1987', '1989', '1991', '1993'], correctIndex: 1, difficulty: 'hard' },
  ],
  Science: [
    { text: 'What gas do plants absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], correctIndex: 2, difficulty: 'easy' },
    { text: 'How many bones are in the adult human body?', options: ['186', '206', '226', '256'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What is the chemical symbol for water?', options: ['H2O', 'CO2', 'O2', 'HO'], correctIndex: 0, difficulty: 'easy' },
    { text: 'Which organ pumps blood through the human body?', options: ['Lungs', 'Heart', 'Liver', 'Kidney'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What is the speed of light in vacuum (approximately)?', options: ['300,000 km/s', '150,000 km/s', '1,000,000 km/s', '3,000 km/s'], correctIndex: 0, difficulty: 'medium' },
    { text: 'Which element has the atomic number 1?', options: ['Helium', 'Hydrogen', 'Oxygen', 'Carbon'], correctIndex: 1, difficulty: 'medium' },
    { text: 'What part of the cell contains the genetic material?', options: ['Mitochondrion', 'Nucleus', 'Ribosome', 'Golgi Body'], correctIndex: 1, difficulty: 'medium' },
    { text: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Lysosome'], correctIndex: 1, difficulty: 'hard' },
    { text: 'Which physicist proposed the theory of general relativity?', options: ['Newton', 'Einstein', 'Bohr', 'Hawking'], correctIndex: 1, difficulty: 'hard' },
    { text: "What is Avogadro's number (approximately)?", options: ['6.02 × 10^23', '3.14 × 10^10', '1.6 × 10^-19', '9.81'], correctIndex: 0, difficulty: 'hard' },
  ],
  Mathematics: [
    { text: 'What is 12 + 9?', options: ['19', '20', '21', '22'], correctIndex: 2, difficulty: 'easy' },
    { text: 'How many sides does a hexagon have?', options: ['5', '6', '7', '8'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What is 7 × 8?', options: ['54', '56', '58', '64'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What is the square root of 144?', options: ['10', '11', '12', '14'], correctIndex: 2, difficulty: 'easy' },
    { text: 'What is the value of π (pi) to 2 decimal places?', options: ['3.12', '3.14', '3.16', '3.18'], correctIndex: 1, difficulty: 'medium' },
    { text: 'Solve: 2x + 6 = 20. What is x?', options: ['5', '6', '7', '8'], correctIndex: 2, difficulty: 'medium' },
    { text: 'What is 15% of 200?', options: ['25', '30', '35', '40'], correctIndex: 1, difficulty: 'medium' },
    { text: 'What is the derivative of x²?', options: ['x', '2x', 'x²', '2'], correctIndex: 1, difficulty: 'hard' },
    { text: 'What is the sum of angles in a triangle?', options: ['90°', '180°', '270°', '360°'], correctIndex: 1, difficulty: 'hard' },
    { text: 'log₁₀(1000) = ?', options: ['1', '2', '3', '10'], correctIndex: 2, difficulty: 'hard' },
  ],
  Programming: [
    { text: 'Which language runs in a web browser by default?', options: ['Python', 'JavaScript', 'C++', 'Java'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Text Machine Language', 'Hyper Tabular Markup Language', 'Home Tool Markup Language'], correctIndex: 0, difficulty: 'easy' },
    { text: 'Which symbol is used for comments in JavaScript?', options: ['#', '//', '<!--', '$$'], correctIndex: 1, difficulty: 'easy' },
    { text: 'What does CSS stand for?', options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style System', 'Colorful Style Sheets'], correctIndex: 1, difficulty: 'easy' },
    { text: 'Which data structure uses LIFO order?', options: ['Queue', 'Stack', 'Linked List', 'Tree'], correctIndex: 1, difficulty: 'medium' },
    { text: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correctIndex: 1, difficulty: 'medium' },
    { text: 'Which HTTP status code means "Not Found"?', options: ['200', '301', '404', '500'], correctIndex: 2, difficulty: 'medium' },
    { text: 'What does API stand for?', options: ['Application Programming Interface', 'Applied Programming Interface', 'Async Process Invocation', 'Auto Program Input'], correctIndex: 0, difficulty: 'hard' },
    { text: 'Which sorting algorithm is generally fastest on average?', options: ['Bubble sort', 'Insertion sort', 'Quick sort', 'Selection sort'], correctIndex: 2, difficulty: 'hard' },
    { text: 'In Big-O notation, which is fastest?', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], correctIndex: 3, difficulty: 'hard' },
  ],
  History: [
    { text: 'Who was the first President of the United States?', options: ['Abraham Lincoln', 'George Washington', 'Thomas Jefferson', 'John Adams'], correctIndex: 1, difficulty: 'easy' },
    { text: 'In which year did Pakistan gain independence?', options: ['1945', '1946', '1947', '1948'], correctIndex: 2, difficulty: 'easy' },
    { text: 'Who discovered America in 1492?', options: ['Vasco da Gama', 'Christopher Columbus', 'Magellan', 'Marco Polo'], correctIndex: 1, difficulty: 'easy' },
    { text: 'The Great Wall of China was primarily built to defend against?', options: ['Romans', 'Mongols', 'Japanese', 'British'], correctIndex: 1, difficulty: 'medium' },
    { text: 'World War I started in which year?', options: ['1912', '1914', '1916', '1918'], correctIndex: 1, difficulty: 'medium' },
    { text: 'Who was the founder of the Mughal Empire?', options: ['Akbar', 'Humayun', 'Babur', 'Aurangzeb'], correctIndex: 2, difficulty: 'medium' },
    { text: 'The Renaissance began in which country?', options: ['France', 'England', 'Italy', 'Spain'], correctIndex: 2, difficulty: 'hard' },
    { text: 'In which year did the Soviet Union dissolve?', options: ['1989', '1991', '1993', '1995'], correctIndex: 1, difficulty: 'hard' },
    { text: 'Which empire built Machu Picchu?', options: ['Aztec', 'Maya', 'Inca', 'Olmec'], correctIndex: 2, difficulty: 'hard' },
    { text: 'Cleopatra was the last active ruler of which kingdom?', options: ['Babylon', 'Persia', 'Egypt', 'Rome'], correctIndex: 2, difficulty: 'hard' },
  ],
  Geography: [
    { text: 'Which is the longest river in the world?', options: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], correctIndex: 1, difficulty: 'easy' },
    { text: 'Mount Everest is located in which mountain range?', options: ['Andes', 'Rockies', 'Himalayas', 'Alps'], correctIndex: 2, difficulty: 'easy' },
    { text: 'Which is the largest desert in the world?', options: ['Sahara', 'Gobi', 'Antarctic', 'Arabian'], correctIndex: 2, difficulty: 'medium' },
    { text: 'Which country has the most population?', options: ['USA', 'China', 'India', 'Indonesia'], correctIndex: 2, difficulty: 'medium' },
    { text: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], correctIndex: 2, difficulty: 'medium' },
    { text: 'Which sea is the deepest?', options: ['Caribbean', 'Mediterranean', 'Bering', 'Philippine'], correctIndex: 3, difficulty: 'hard' },
    { text: 'How many time zones does Russia have?', options: ['7', '9', '11', '13'], correctIndex: 2, difficulty: 'hard' },
    { text: 'What is the smallest continent by land area?', options: ['Europe', 'Australia', 'Antarctica', 'South America'], correctIndex: 1, difficulty: 'easy' },
    { text: 'The Amazon rainforest is mostly in which country?', options: ['Peru', 'Colombia', 'Brazil', 'Venezuela'], correctIndex: 2, difficulty: 'medium' },
    { text: 'Which African country has the largest population?', options: ['Egypt', 'Ethiopia', 'Nigeria', 'South Africa'], correctIndex: 2, difficulty: 'hard' },
  ],
};

// Demo accounts that are ALWAYS guaranteed to exist after seeding runs.
// Seeding is idempotent — if a demo user with this email already exists
// (regardless of who created it), we skip re-creating it. If it doesn't
// exist, we create it. This means the demo accounts will always work,
// even if you registered other accounts first.
const DEMO_USERS = [
  {
    name: 'Admin User',
    email: 'admin@estudy.app',
    password: 'admin123',
    role: 'admin',
    avatarColor: '#8B5CF6',
  },
  {
    name: 'Demo Student',
    email: 'student@estudy.app',
    password: 'student123',
    role: 'student',
    avatarColor: '#6366F1',
  },
];

async function runIfEmpty() {
  const cats = collection('categories');
  const users = collection('users');
  const questions = collection('questions');

  const env = require('./config/env');

  // --- Categories + Questions ---
  const catCount = await cats.count();
  if (catCount === 0) {
    const inserted = [];
    for (const c of CATEGORIES) {
      const doc = await cats.insert({ ...c, active: true });
      inserted.push(doc);
    }
    for (const cat of inserted) {
      const list = QUESTIONS[cat.name] || [];
      for (const q of list) {
        await questions.insert({
          ...q,
          categoryId: cat._id,
          active: true,
          tags: [],
          explanation: '',
        });
      }
    }
    console.log(`[seed] Seeded ${inserted.length} categories with sample questions`);
  } else {
    console.log(`[seed] ${catCount} categories already present — skipping category seed`);
  }

  // --- Demo users (idempotent per email) ---
  // The first registered user is normally promoted to admin, but the demo
  // admin user is always created with admin role explicitly.
  let created = 0;
  let skipped = 0;
  for (const demo of DEMO_USERS) {
    const existing = await users.findOne({ email: demo.email });
    if (existing) {
      skipped++;
      continue;
    }
    const passwordHash = await bcrypt.hash(demo.password, env.bcryptRounds);
    await users.insert({
      name: demo.name,
      email: demo.email,
      passwordHash,
      role: demo.role,
      status: 'active',
      avatarColor: demo.avatarColor,
      points: 0,
      streak: 0,
      warnings: 0,
    });
    created++;
  }
  if (created > 0) {
    console.log(`[seed] Created ${created} demo user(s):`);
    for (const demo of DEMO_USERS) {
      console.log(`       ${demo.email} / ${demo.password}  (${demo.role})`);
    }
  } else if (skipped > 0) {
    console.log(`[seed] Demo users already exist — using:`);
    for (const demo of DEMO_USERS) {
      console.log(`       ${demo.email} / ${demo.password}  (${demo.role})`);
    }
  }
}

async function main() {
  const { connect } = require('./config/db');
  await connect();
  await runIfEmpty();
  process.exit(0);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runIfEmpty };
