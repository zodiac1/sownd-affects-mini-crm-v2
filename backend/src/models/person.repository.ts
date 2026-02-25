import { db } from '../db';
import { person } from '../schema';
import { sql, asc, desc } from 'drizzle-orm';
import type { Person, PersonListParams, PersonListResponse, PersonCreateRequest } from './person.model';
import { isPerson, isArray, isError, isUniqueConstraintError, isPositiveInteger, isObject } from '../utils/typeGuards';
import { sanitizeString } from '../utils/sanitize';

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
      // Type guard: ensure id is a positive integer
      if (!isPositiveInteger(id)) {
        throw new Error('Invalid ID: must be a positive integer');
      }

      const result: unknown = await db.select().from(person).where(sql`${person.id} = ${id}`);
      
      if (!isArray(result) || result.length === 0) {
        return null;
      }

      const personRecord = result[0];
      
      // Type guard: verify the result is a valid Person object
      if (!isPerson(personRecord)) {
        throw new Error('Invalid person object returned from database');
      }

      return personRecord;
    } catch (error) {
      if (isError(error) && error.message === 'Invalid ID: must be a positive integer') {
        throw error;
      }
      throw new Error(`Failed to fetch person with ID ${id}`);
    }
  }

  /**
   * List all people with pagination, search, and filtering
   */
  static async findAll(params: PersonListParams): Promise<PersonListResponse> {
    try {
      const { page, pageSize, search, status, sort } = params;
      
      // Type guard: validate parameters
      if (!isPositiveInteger(page) || !isPositiveInteger(pageSize)) {
        throw new Error('Invalid pagination parameters');
      }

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

      // Fetch data with safe ordering
      const orderByClause = sort === 'asc' ? asc(person.createdAt) : desc(person.createdAt);
      const data = await db
        .select()
        .from(person)
        .where(whereClause)
        .orderBy(orderByClause)
        .limit(pageSize)
        .offset(offset);

      // Type guard: verify data is an array of valid persons
      if (!isArray(data)) {
        throw new Error('Invalid data returned from database');
      }

      // Count total records
      const countResult = await db
        .select({ count: sql`count(*)` })
        .from(person)
        .where(whereClause);

      let total = 0;
      if (isArray(countResult) && countResult.length > 0) {
        const countObj = countResult[0];
        if (isObject(countObj) && typeof countObj.count === 'number') {
          total = countObj.count;
        }
      }

      return {
        data: data as Person[],
        page,
        pageSize,
        total: Number(total)
      };
    } catch (error) {
      if (isError(error) && error.message === 'Invalid pagination parameters') {
        throw error;
      }
      throw new Error('Failed to fetch people');
    }
  }

  /**
   * Create a new person
   */
  static async create(data: PersonCreateRequest): Promise<Person> {
    try {
      // Type guard: ensure data is a valid PersonCreateRequest
      if (!isObject(data)) {
        throw new Error('Invalid data: must be an object');
      }

      const createdAt = new Date().toISOString();

      const result = await db.insert(person).values({
        firstName: sanitizeString(data.firstName.trim()) || data.firstName.trim(),
        lastName: sanitizeString(data.lastName.trim()) || data.lastName.trim(),
        email: sanitizeString(data.email.trim()) || data.email.trim(),
        status: data.status,
        createdAt,
        phone: sanitizeString(data.phone?.trim()),
        company: sanitizeString(data.company?.trim()),
        roleTitle: sanitizeString(data.roleTitle?.trim()),
        tags: Array.isArray(data.tags) 
          ? data.tags.map(tag => sanitizeString(tag) || tag).join(',')
          : sanitizeString(data.tags?.trim()),
        notes: sanitizeString(data.notes?.trim()),
        source: data.source,
        lastContactedAt: data.lastContactedAt
      });

      // Get the ID from result (Drizzle-specific handling)
      let newId = 1;
      if (isObject(result) && 'lastInsertRowid' in result) {
        newId = Number(result.lastInsertRowid);
      }

      // Return the created person
      const newPerson = await this.findById(newId);

      if (!newPerson) {
        throw new Error('Failed to retrieve created person');
      }

      return newPerson;
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new Error('Email must be unique');
      }
      if (isError(error) && error.message.includes('must be an object')) {
        throw error;
      }
      throw new Error('Failed to create person');
    }
  }

  /**
   * Update an existing person
   */
  static async update(id: number, data: Partial<PersonCreateRequest>): Promise<Person> {
    try {
      // Type guard: ensure id is valid
      if (!isPositiveInteger(id)) {
        throw new Error('Invalid ID: must be a positive integer');
      }

      // Type guard: ensure data is an object
      if (!isObject(data)) {
        throw new Error('Invalid data: must be an object');
      }

      // Verify person exists
      const existingPerson = await this.findById(id);
      if (!existingPerson) {
        throw new Error('Person not found');
      }

      // Update the person
      await db.update(person)
        .set({
          firstName: data.firstName ? (sanitizeString(data.firstName.trim()) || data.firstName.trim()) : undefined,
          lastName: data.lastName ? (sanitizeString(data.lastName.trim()) || data.lastName.trim()) : undefined,
          email: data.email ? (sanitizeString(data.email.trim()) || data.email.trim()) : undefined,
          status: data.status,
          phone: data.phone ? sanitizeString(data.phone.trim()) : undefined,
          company: data.company ? sanitizeString(data.company.trim()) : undefined,
          roleTitle: data.roleTitle ? sanitizeString(data.roleTitle.trim()) : undefined,
          tags: Array.isArray(data.tags) 
            ? data.tags.map(tag => sanitizeString(tag) || tag).join(',')
            : data.tags ? sanitizeString(data.tags.trim()) : undefined,
          notes: data.notes ? sanitizeString(data.notes.trim()) : undefined,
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
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new Error('Email must be unique');
      }
      if (isError(error) && (error.message === 'Person not found' || error.message.includes('must be'))) {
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
      // Type guard: ensure id is a positive integer
      if (!isPositiveInteger(id)) {
        throw new Error('Invalid ID: must be a positive integer');
      }

      // Verify person exists
      const existingPerson = await this.findById(id);
      if (!existingPerson) {
        throw new Error('Person not found');
      }

      // Delete the person
      const result = await db.delete(person).where(sql`${person.id} = ${id}`);

      // Check if deletion was successful (type guard for result type)
      return typeof result === 'number' ? result > 0 : false;
    } catch (error) {
      if (isError(error) && (error.message === 'Person not found' || error.message.includes('Invalid ID'))) {
        throw error;
      }
      throw new Error('Failed to delete person');
    }
  }
}
