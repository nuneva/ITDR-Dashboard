/**
 * ITDR Account Data Generator
 * Generates 5000 realistic user accounts with detection data
 */

import { Account, Priority, AccountStatus, DetectionSummaryItem, DashboardStats } from './mockAccounts';
import { detectionCatalog } from './eventsData';

// Realistic first names
const firstNames = [
  'James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'David', 'Elizabeth',
  'William', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Christopher', 'Karen',
  'Charles', 'Lisa', 'Daniel', 'Nancy', 'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra',
  'Donald', 'Ashley', 'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kenneth', 'Dorothy', 'Kevin', 'Carol', 'Brian', 'Amanda', 'George', 'Melissa', 'Timothy', 'Deborah',
  'Ronald', 'Stephanie', 'Edward', 'Rebecca', 'Jason', 'Sharon', 'Jeffrey', 'Laura', 'Ryan', 'Cynthia',
  'Jacob', 'Kathleen', 'Gary', 'Amy', 'Nicholas', 'Angela', 'Eric', 'Shirley', 'Jonathan', 'Anna',
  'Stephen', 'Brenda', 'Larry', 'Pamela', 'Justin', 'Emma', 'Scott', 'Nicole', 'Brandon', 'Helen',
  'Benjamin', 'Samantha', 'Samuel', 'Katherine', 'Raymond', 'Christine', 'Gregory', 'Debra', 'Frank', 'Rachel',
  'Alexander', 'Carolyn', 'Patrick', 'Janet', 'Jack', 'Catherine', 'Dennis', 'Maria', 'Jerry', 'Heather',
  'Tyler', 'Diane', 'Aaron', 'Ruth', 'Jose', 'Julie', 'Adam', 'Olivia', 'Nathan', 'Joyce',
  'Henry', 'Virginia', 'Douglas', 'Victoria', 'Zachary', 'Kelly', 'Peter', 'Lauren', 'Kyle', 'Christina',
  'Noah', 'Joan', 'Ethan', 'Evelyn', 'Jeremy', 'Judith', 'Walter', 'Megan', 'Christian', 'Andrea',
  'Keith', 'Cheryl', 'Roger', 'Hannah', 'Terry', 'Jacqueline', 'Austin', 'Martha', 'Sean', 'Gloria',
  'Gerald', 'Teresa', 'Carl', 'Ann', 'Harold', 'Sara', 'Dylan', 'Madison', 'Arthur', 'Frances',
  'Lawrence', 'Kathryn', 'Jordan', 'Janice', 'Jesse', 'Jean', 'Bryan', 'Abigail', 'Billy', 'Alice',
  'Bruce', 'Judy', 'Gabriel', 'Sophia', 'Joe', 'Grace', 'Logan', 'Denise', 'Albert', 'Amber',
  'Willie', 'Doris', 'Alan', 'Marilyn', 'Eugene', 'Danielle', 'Vincent', 'Beverly', 'Russell', 'Isabella',
  'Elijah', 'Theresa', 'Randy', 'Diana', 'Philip', 'Natalie', 'Harry', 'Brittany', 'Bobby', 'Charlotte',
  'Johnny', 'Marie', 'Howard', 'Kayla', 'Roy', 'Alexis', 'Martin', 'Lori', 'Wei', 'Yuki',
  'Chen', 'Priya', 'Raj', 'Aisha', 'Omar', 'Fatima', 'Ali', 'Hassan', 'Mohammed', 'Ling',
  'Hiroshi', 'Sakura', 'Min', 'Jin', 'Sanjay', 'Deepa', 'Viktor', 'Olga', 'Ivan', 'Natasha',
  'Carlos', 'Maria', 'Diego', 'Sofia', 'Luis', 'Isabella', 'Miguel', 'Valentina', 'Andres', 'Camila',
];

// Realistic last names
const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts',
  'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker', 'Cruz', 'Edwards', 'Collins', 'Reyes',
  'Stewart', 'Morris', 'Morales', 'Murphy', 'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper',
  'Peterson', 'Bailey', 'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson',
  'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes',
  'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross', 'Foster', 'Jimenez',
  'Powell', 'Jenkins', 'Perry', 'Russell', 'Sullivan', 'Bell', 'Coleman', 'Butler', 'Henderson', 'Barnes',
  'Gonzales', 'Fisher', 'Vasquez', 'Simmons', 'Stokes', 'Simpson', 'Crawford', 'Olsen', 'Chen', 'Wang',
  'Zhang', 'Li', 'Liu', 'Yang', 'Huang', 'Wu', 'Zhou', 'Xu', 'Sun', 'Ma',
  'Kumar', 'Singh', 'Sharma', 'Gupta', 'Shah', 'Verma', 'Joshi', 'Reddy', 'Rao', 'Mehta',
  'Tanaka', 'Yamamoto', 'Nakamura', 'Watanabe', 'Ito', 'Sato', 'Suzuki', 'Takahashi', 'Kobayashi', 'Kato',
  'Mueller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann',
  'Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco',
  'Dubois', 'Laurent', 'Bernard', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau',
  'Kowalski', 'Nowak', 'Wojcik', 'Kowalczyk', 'Kaminski', 'Lewandowski', 'Zielinski', 'Szymanski', 'Wozniak', 'Dabrowski',
];

// All 15 official ITDR detection types with weights and severity
// Based on the ITDR Detection UX Reference Table

// Seeded random for reproducibility
class SeededRandom {
  private seed: number;
  
  constructor(seed: number) {
    this.seed = seed;
  }
  
  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }
  
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  
  pick<T>(array: T[]): T {
    return array[this.nextInt(0, array.length - 1)];
  }
  
  shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}

// Generate weighted random detection
function getWeightedDetection(rng: SeededRandom): typeof detectionCatalog[0] {
  const totalWeight = detectionCatalog.reduce((sum, d) => sum + d.weight, 0);
  let random = rng.next() * totalWeight;

  for (const detection of detectionCatalog) {
    random -= detection.weight;
    if (random <= 0) return detection;
  }
  return detectionCatalog[0];
}

// Generate time ago string
function generateTimeAgo(_rng: SeededRandom, hoursAgo: number): string {
  if (hoursAgo < 1) {
    const mins = Math.max(1, Math.floor(hoursAgo * 60));
    return `${mins} minute${mins > 1 ? 's' : ''} ago`;
  } else if (hoursAgo < 24) {
    const hours = Math.floor(hoursAgo);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (hoursAgo < 168) {
    const days = Math.floor(hoursAgo / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    const weeks = Math.floor(hoursAgo / 168);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }
}

// Generate accounts
export function generateAccounts(count: number = 5000, seed: number = 42): Account[] {
  const rng = new SeededRandom(seed);
  const accounts: Account[] = [];
  const usedUsernames = new Set<string>();
  
  for (let i = 0; i < count; i++) {
    // Generate unique username
    let username: string;
    let attempts = 0;
    do {
      const firstName = rng.pick(firstNames).toLowerCase();
      const lastName = rng.pick(lastNames).toLowerCase();
      const suffix = attempts > 0 ? rng.nextInt(1, 999) : '';
      username = `${firstName}.${lastName}${suffix}`;
      attempts++;
    } while (usedUsernames.has(username) && attempts < 100);
    usedUsernames.add(username);
    
    // Generate detections (1-6 different types)
    const numDetectionTypes = rng.nextInt(1, 6);
    const detectionSummary: DetectionSummaryItem[] = [];
    const usedDetections = new Set<string>();
    
    let maxSeverityLevel = 0; // 0=low, 1=low-medium, 2=medium, 3=medium-high, 4=high
    
    const severityToLevel: Record<string, number> = {
      'low': 0,
      'low-medium': 1,
      'medium': 2,
      'medium-high': 3,
      'high': 4,
    };
    
    for (let j = 0; j < numDetectionTypes; j++) {
      let detection;
      let detectionAttempts = 0;
      do {
        detection = getWeightedDetection(rng);
        detectionAttempts++;
      } while (usedDetections.has(detection.name) && detectionAttempts < 20);
      
      if (!usedDetections.has(detection.name)) {
        usedDetections.add(detection.name);
        
        const severityLevel = severityToLevel[detection.severity];
        if (severityLevel > maxSeverityLevel) {
          maxSeverityLevel = severityLevel;
        }
        
        // Count varies by severity - high severity detections tend to have lower counts
        let maxCount: number;
        if (detection.severity === 'high') {
          maxCount = rng.nextInt(1, 12);
        } else if (detection.severity === 'medium-high') {
          maxCount = rng.nextInt(2, 18);
        } else if (detection.severity === 'medium') {
          maxCount = rng.nextInt(2, 25);
        } else if (detection.severity === 'low-medium') {
          maxCount = rng.nextInt(3, 30);
        } else {
          maxCount = rng.nextInt(1, 35);
        }
        
        detectionSummary.push({
          name: detection.name,
          count: maxCount,
        });
      }
    }
    
    // Calculate total count
    const totalCount = detectionSummary.reduce((sum, d) => sum + d.count, 0);
    
    // Determine priority based on max detection severity and total count
    let priority: Priority;
    if (maxSeverityLevel >= 4 && totalCount > 10) {
      priority = 'High';
    } else if (maxSeverityLevel >= 4 || (maxSeverityLevel >= 3 && totalCount > 15)) {
      priority = rng.next() > 0.25 ? 'High' : 'Medium';
    } else if (maxSeverityLevel >= 3 || (maxSeverityLevel >= 2 && totalCount > 20)) {
      priority = rng.next() > 0.4 ? 'Medium' : 'High';
    } else if (maxSeverityLevel >= 2 || totalCount > 15) {
      priority = rng.next() > 0.5 ? 'Medium' : 'Low';
    } else {
      priority = rng.next() > 0.8 ? 'Medium' : 'Low';
    }
    
    // Determine status - distribution: 38% unresolved, 50% investigated, 12% escalated
    let status: AccountStatus;
    const statusRoll = rng.next();
    if (statusRoll < 0.38) {
      status = 'Unresolved';
    } else if (statusRoll < 0.88) {
      status = 'Investigated';
    } else {
      status = 'Escalated';
    }
    
    // High priority accounts more likely to be unresolved
    if (priority === 'High' && status === 'Investigated' && rng.next() < 0.4) {
      status = 'Unresolved';
    }
    
    // Generate last activity - more recent for unresolved
    let hoursAgo: number;
    if (status === 'Unresolved') {
      hoursAgo = rng.next() * rng.next() * 72; // Skewed toward recent
    } else if (status === 'Escalated') {
      hoursAgo = rng.nextInt(1, 48);
    } else {
      hoursAgo = rng.nextInt(12, 336); // 12 hours to 2 weeks
    }
    
    accounts.push({
      id: `acc_${String(i + 1).padStart(5, '0')}`,
      rank: 0, // Will be assigned after sorting
      accountId: `USR-${String(10001 + i).padStart(5, '0')}`,
      username,
      priority,
      detectionSummary: detectionSummary.sort((a, b) => b.count - a.count),
      count: totalCount,
      lastActivity: generateTimeAgo(rng, hoursAgo),
      status,
    });
  }
  
  // Sort by priority and count to assign ranks
  accounts.sort((a, b) => {
    const priorityOrder = { High: 0, Medium: 1, Low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.count - a.count;
  });
  
  // Assign ranks
  accounts.forEach((account, index) => {
    account.rank = index + 1;
  });
  
  return accounts;
}

// Generate dashboard stats from accounts
export function generateStats(accounts: Account[]): DashboardStats {
  return {
    totalAccounts: accounts.length,
    unresolved: accounts.filter(a => a.status === 'Unresolved').length,
    investigated: accounts.filter(a => a.status === 'Investigated').length,
    escalated: accounts.filter(a => a.status === 'Escalated').length,
  };
}

// Pre-generated data
export const generatedAccounts = generateAccounts(5000);
export const generatedStats = generateStats(generatedAccounts);

