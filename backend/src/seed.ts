import { db } from './db';
import { person } from './schema';
import { faker } from '@faker-js/faker';

/**
 * Sanitize phone number to remove any letters and invalid characters
 * Only keeps: digits, spaces, hyphens, plus signs, parentheses, and periods
 */
function sanitizePhoneNumber(phone: string): string {
  return phone.replace(/[^\d\s\-\+\(\)\.]/g, '').trim() || '555-0100';
}

async function seed() {
  const generatedEmails = new Set<string>();

  const people = Array.from({ length: 3000 }).map(() => {
    // Generate unique email - regenerate if already exists
    let email = faker.internet.email();
    while (generatedEmails.has(email)) {
      email = faker.internet.email();
    }
    generatedEmails.add(email);

    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email,
      status: faker.helpers.arrayElement(['lead', 'active', 'churned']),
      createdAt: new Date(faker.date.past()).toISOString(),
      phone: sanitizePhoneNumber(faker.phone.number()),
      company: faker.company.name(),
      roleTitle: faker.person.jobTitle(),
      tags: faker.helpers.arrayElements(['vip', 'newsletter', 'event', 'partner', 'prospect'], { min: 0, max: 3 }).join(','),
      notes: faker.lorem.sentence(),
      source: faker.helpers.arrayElement(['referral', 'inbound', 'event', 'outbound', 'other']),
      lastContactedAt: faker.datatype.boolean() ? new Date(faker.date.recent()).toISOString() : undefined,
    };
  });

  // Insert in batches to avoid SQLite parameter limits
  const batchSize = 500;
  for (let i = 0; i < people.length; i += batchSize) {
    await db.insert(person).values(people.slice(i, i + batchSize));
  }
  console.log('Seeded 3000 people');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
