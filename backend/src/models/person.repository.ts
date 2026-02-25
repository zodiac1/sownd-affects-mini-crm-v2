import { db } from '../db';
import { person } from '../schema';
import { sql } from 'drizzle-orm';
import type { Person, PersonListParams, PersonListResponse, PersonCreateRequest } from './person.model';

/**
 * Person Repository
 * Handles all database operations for the Person entity
 */
export class PersonRepository {
  /**
   * Find a person by ID
   */
  static async findById(id: number): Promise<Person | null> {
    try {
      const result = await db.select().from(person).where(sql`${person.id} = ${id}`);
      return Array.isArray(result) && result.length > 0 ? (result[0] as Person) : null;
    } catch (error) {
      throw new Error(`Failed to fetch person with ID ${id}`);
    }
  }

  /**
   * List all people with pagination, search, and filtering
   */
  static async findAll(params: PersonListParams): Promise<PersonListResponse> {
    try {
      const { page, pageSize, search, status, sort } = params;
      const offset = (page - 1) * pageSize;

      // Build WHERE clause based on filters
      let whereClause = undefined;
      if (search && status) {
        const like = `%${search}%`;
        whereClause = sql`(${person.status} = ${status}) AND (${person.firstName} LIKE ${like} OR ${person.lastName} LIKE ${like} OR ${person.email} LIKE ${like})`;
      } else if (search) {
        const like = `%${search}%`;
        whereClause = sql`${person.firstName} LIKE ${like} OR ${person.lastName} LIKE ${like} OR ${person.email} LIKE ${like}`;
      } else if (status) {
        whereClause = sql`${person.status} = ${status}`;
      }

      // Fetch data
      const data = await db
        .select()
        .from(person)
        .where(whereClause)
        .orderBy(sql.raw(`created_at ${sort}`))
        .limit(pageSize)
        .offset(offset);

      // Count total records
      const countResult = await db
        .select({ count: sql`count(*)` })
        .from(person)
        .where(whereClause);

      const total = Array.isArray(countResult) && countResult.length > 0 ? countResult[0].count : 0;

      return {
        data: Array.isArray(data) ? (data as Person[]) : [],
        page,
        pageSize,
        total: Number(total)
      };
    } catch (error) {
      throw new Error('Failed to fetch people');
    }
  }

  /**
   * Create a new person
   */
  static async create(data: PersonCreateRequest): Promise<Person> {
    try {
      const createdAt = new Date().toISOString();

      const result = await db.insert(person).values({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim(),
        status: data.status,
        createdAt,
        phone: data.phone?.trim(),
        company: data.company?.trim(),
        roleTitle: data.roleTitle?.trim(),
        tags: Array.isArray(data.tags) ? data.tags.join(',') : data.tags?.trim(),
        notes: data.notes?.trim(),
        source: data.source,
        lastContactedAt: data.lastContactedAt
      });

      // Return the created person (Drizzle's insert typically returns the inserted value)
      const newPerson = await this.findById(
        typeof result === 'object' && result !== null && 'lastInsertRowid' in result
          ? Number(result.lastInsertRowid)
          : 1
      );

      if (!newPerson) {
        throw new Error('Failed to retrieve created person');
      }

      return newPerson;
    } catch (error: any) {
      if (error && error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new Error('Email must be unique');
      }
      throw new Error('Failed to create person');
    }
  }

  /**
   * Update an existing person
   */
  static async update(id: number, data: Partial<PersonCreateRequest>): Promise<Person> {
    try {
      // Verify person exists
      const existingPerson = await this.findById(id);
      if (!existingPerson) {
        throw new Error('Person not found');
      }

      // Update the person
      await db.update(person)
        .set({
          firstName: data.firstName ? data.firstName.trim() : undefined,
          lastName: data.lastName ? data.lastName.trim() : undefined,
          email: data.email ? data.email.trim() : undefined,
          status: data.status,
          phone: data.phone?.trim(),
          company: data.company?.trim(),
          roleTitle: data.roleTitle?.trim(),
          tags: Array.isArray(data.tags) ? data.tags.join(',') : data.tags?.trim(),
          notes: data.notes?.trim(),
          source: data.source,
          lastContactedAt: data.lastContactedAt
        })
        .where(sql`${person.id} = ${id}`);

      // Fetch and return updated person
      const updatedPerson = await this.findById(id);
      if (!updatedPerson) {
        throw new Error('Failed to retrieve updated person');
      }

      return updatedPerson;
    } catch (error: any) {
      if (error && error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new Error('Email must be unique');
      }
      if (error.message === 'Person not found') {
        throw error;
      }
      throw new Error('Failed to update person');
    }
  }

  /**
   * Delete a person
   */
  static async delete(id: number): Promise<boolean> {
    try {
      // Verify person exists
      const existingPerson = await this.findById(id);
      if (!existingPerson) {
        throw new Error('Person not found');
      }

      // Delete the person
      const result = await db.delete(person).where(sql`${person.id} = ${id}`);

      // Check if deletion was successful
      return typeof result === 'number' ? result > 0 : false;
    } catch (error: any) {
      if (error.message === 'Person not found') {
        throw error;
      }
      throw new Error('Failed to delete person');
    }
  }
}
