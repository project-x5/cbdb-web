import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { LibSQLDatabase } from 'drizzle-orm/libsql';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';
import { APP_DB_CONNECTION } from '../db/db.module';
import * as schema from '../db/schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const BCRYPT_SALT_ROUNDS = 10;

/**
 * Strip the password field from a user object before returning it.
 */
function excludePassword<T extends Record<string, unknown>>(user: T): Omit<T, 'password'> {
  const result = { ...user };
  delete result.password;
  return result as Omit<T, 'password'>;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject(APP_DB_CONNECTION)
    private db: LibSQLDatabase<typeof schema>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, BCRYPT_SALT_ROUNDS);

    const [newUser] = await this.db
      .insert(schema.users)
      .values({
        email: createUserDto.email,
        name: createUserDto.name,
        password: hashedPassword,
      })
      .returning();

    return excludePassword(newUser);
  }

  async findAll() {
    const users = await this.db.select().from(schema.users);
    return users.map(excludePassword);
  }

  async findOne(id: number) {
    const [user] = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, id));

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return excludePassword(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const updateData: Record<string, unknown> = {
      ...updateUserDto,
      updatedAt: new Date().toISOString(),
    };

    // Hash password if it's being updated
    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, BCRYPT_SALT_ROUNDS);
    }

    const [updatedUser] = await this.db
      .update(schema.users)
      .set(updateData)
      .where(eq(schema.users.id, id))
      .returning();

    if (!updatedUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return excludePassword(updatedUser);
  }

  async remove(id: number) {
    const [deletedUser] = await this.db
      .delete(schema.users)
      .where(eq(schema.users.id, id))
      .returning();

    if (!deletedUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return excludePassword(deletedUser);
  }
}
