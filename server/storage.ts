import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { eq, desc, and } from "drizzle-orm";
import ws from "ws";
import {
  type User,
  type InsertUser,
  type Room,
  type InsertRoom,
  type Message,
  type InsertMessage,
  type MessageWithSender,
  type RoomWithDetails,
  type RoomMember,
  users,
  rooms,
  messages,
  roomMembers,
} from "@shared/schema";

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  createUser(user: InsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  createRoom(room: InsertRoom, creatorId: string): Promise<Room>;
  getRoomById(id: string): Promise<Room | undefined>;
  getAllRooms(): Promise<RoomWithDetails[]>;
  getRoomsForUser(userId: string): Promise<RoomWithDetails[]>;

  addRoomMember(roomId: string, userId: string): Promise<RoomMember>;
  isRoomMember(roomId: string, userId: string): Promise<boolean>;
  getRoomMembers(roomId: string): Promise<User[]>;

  createMessage(message: InsertMessage, senderId: string): Promise<Message>;
  getMessagesByRoom(roomId: string, limit?: number): Promise<MessageWithSender[]>;
}

export class DatabaseStorage implements IStorage {
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user!;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createRoom(insertRoom: InsertRoom, creatorId: string): Promise<Room> {
    const [room] = await db
      .insert(rooms)
      .values({ ...insertRoom, createdBy: creatorId })
      .returning();

    await this.addRoomMember(room!.id, creatorId);
    return room!;
  }

  async getRoomById(id: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room;
  }

  async getAllRooms(): Promise<RoomWithDetails[]> {
    const allRooms = await db.select().from(rooms).orderBy(desc(rooms.createdAt));

    const roomsWithDetails = await Promise.all(
      allRooms.map(async (room) => {
        const members = await db
          .select()
          .from(roomMembers)
          .where(eq(roomMembers.roomId, room.id));

        const lastMessageResult = await db
          .select({
            id: messages.id,
            content: messages.content,
            roomId: messages.roomId,
            senderId: messages.senderId,
            createdAt: messages.createdAt,
            senderId_user: users.id,
            senderName: users.name,
            senderEmail: users.email,
          })
          .from(messages)
          .leftJoin(users, eq(messages.senderId, users.id))
          .where(eq(messages.roomId, room.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        const lastMessage = lastMessageResult[0]
          ? {
              id: lastMessageResult[0].id,
              content: lastMessageResult[0].content,
              roomId: lastMessageResult[0].roomId,
              senderId: lastMessageResult[0].senderId,
              createdAt: lastMessageResult[0].createdAt,
              sender: {
                id: lastMessageResult[0].senderId_user!,
                name: lastMessageResult[0].senderName!,
                email: lastMessageResult[0].senderEmail!,
              },
            }
          : undefined;

        return {
          ...room,
          memberCount: members.length,
          lastMessage,
          unreadCount: 0,
        };
      })
    );

    return roomsWithDetails;
  }

  async getRoomsForUser(userId: string): Promise<RoomWithDetails[]> {
    const userRoomIds = await db
      .select({ roomId: roomMembers.roomId })
      .from(roomMembers)
      .where(eq(roomMembers.userId, userId));

    const roomIds = userRoomIds.map((r) => r.roomId);

    if (roomIds.length === 0) {
      return [];
    }

    const allRooms = await this.getAllRooms();
    return allRooms.filter((room) => roomIds.includes(room.id));
  }

  async addRoomMember(roomId: string, userId: string): Promise<RoomMember> {
    const [member] = await db
      .insert(roomMembers)
      .values({ roomId, userId })
      .returning();
    return member!;
  }

  async isRoomMember(roomId: string, userId: string): Promise<boolean> {
    const [member] = await db
      .select()
      .from(roomMembers)
      .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)));
    return !!member;
  }

  async getRoomMembers(roomId: string): Promise<User[]> {
    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        password: users.password,
        createdAt: users.createdAt,
      })
      .from(roomMembers)
      .leftJoin(users, eq(roomMembers.userId, users.id))
      .where(eq(roomMembers.roomId, roomId));

    return result.map((r) => ({
      id: r.id!,
      name: r.name!,
      email: r.email!,
      password: r.password!,
      createdAt: r.createdAt!,
    }));
  }

  async createMessage(
    insertMessage: InsertMessage,
    senderId: string
  ): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values({ ...insertMessage, senderId })
      .returning();
    return message!;
  }

  async getMessagesByRoom(
    roomId: string,
    limit: number = 100
  ): Promise<MessageWithSender[]> {
    const result = await db
      .select({
        id: messages.id,
        content: messages.content,
        roomId: messages.roomId,
        senderId: messages.senderId,
        createdAt: messages.createdAt,
        senderId_user: users.id,
        senderName: users.name,
        senderEmail: users.email,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.roomId, roomId))
      .orderBy(messages.createdAt)
      .limit(limit);

    return result.map((r) => ({
      id: r.id,
      content: r.content,
      roomId: r.roomId,
      senderId: r.senderId,
      createdAt: r.createdAt,
      sender: {
        id: r.senderId_user!,
        name: r.senderName!,
        email: r.senderEmail!,
      },
    }));
  }
}

export const storage = new DatabaseStorage();
