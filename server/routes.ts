import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { storage } from "./storage";
import { authenticateToken, generateToken, type AuthRequest } from "./middleware/auth";
import { insertUserSchema, loginSchema, insertRoomSchema, insertMessageSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import xss from "xss";
import { body, validationResult } from "express-validator";

const SALT_ROUNDS = 10;

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      credentials: true,
    },
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);

      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, SALT_ROUNDS);

      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      const token = generateToken(user.id);

      const { password, ...userWithoutPassword } = user;

      res.status(201).json({
        user: userWithoutPassword,
        token,
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);

      const user = await storage.getUserByEmail(validatedData.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isPasswordValid = await bcrypt.compare(
        validatedData.password,
        user.password
      );

      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = generateToken(user.id);

      const { password, ...userWithoutPassword } = user;

      res.json({
        user: userWithoutPassword,
        token,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  app.get("/api/rooms", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const rooms = await storage.getAllRooms();
      res.json(rooms);
    } catch (error: any) {
      console.error("Get rooms error:", error);
      res.status(500).json({ message: "Failed to fetch rooms" });
    }
  });

  app.post("/api/rooms", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertRoomSchema.parse(req.body);

      const room = await storage.createRoom(validatedData, req.userId!);

      io.emit("room:created", room);

      res.status(201).json(room);
    } catch (error: any) {
      console.error("Create room error:", error);
      res.status(400).json({ message: error.message || "Failed to create room" });
    }
  });

  app.get("/api/rooms/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      const room = await storage.getRoomById(id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const isMember = await storage.isRoomMember(id, req.userId!);
      if (!isMember && room.isPrivate) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(room);
    } catch (error: any) {
      console.error("Get room error:", error);
      res.status(500).json({ message: "Failed to fetch room" });
    }
  });

  app.get("/api/rooms/:id/messages", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      const room = await storage.getRoomById(id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const isMember = await storage.isRoomMember(id, req.userId!);
      if (!isMember) {
        if (room.isPrivate) {
          return res.status(403).json({ message: "Access denied" });
        }
        await storage.addRoomMember(id, req.userId!);
      }

      const messages = await storage.getMessagesByRoom(id, 100);
      res.json(messages);
    } catch (error: any) {
      console.error("Get messages error:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/rooms/:id/messages", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      const sanitizedContent = xss(req.body.content || "");

      const validatedData = insertMessageSchema.parse({
        content: sanitizedContent,
        roomId: id,
      });

      const room = await storage.getRoomById(id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const isMember = await storage.isRoomMember(id, req.userId!);
      if (!isMember) {
        if (room.isPrivate) {
          return res.status(403).json({ message: "Access denied" });
        }
        await storage.addRoomMember(id, req.userId!);
      }

      const message = await storage.createMessage(validatedData, req.userId!);

      const messageWithSender = await storage.getMessagesByRoom(id, 100);
      const sentMessage = messageWithSender.find((m) => m.id === message.id);

      io.to(id).emit("message:new", sentMessage);

      res.status(201).json(message);
    } catch (error: any) {
      console.error("Send message error:", error);
      res.status(400).json({ message: error.message || "Failed to send message" });
    }
  });

  app.get("/api/users", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const users = await storage.getAllUsers();

      const usersWithoutPasswords = users.map(({ password, ...user }) => user);

      res.json(usersWithoutPasswords);
    } catch (error: any) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("room:join", (roomId: string) => {
      socket.join(roomId);
      console.log(`User ${socket.id} joined room ${roomId}`);
    });

    socket.on("room:leave", (roomId: string) => {
      socket.leave(roomId);
      console.log(`User ${socket.id} left room ${roomId}`);
    });

    socket.on("typing:start", ({ roomId, userName }) => {
      socket.to(roomId).emit("user:typing", { userName });
    });

    socket.on("typing:stop", ({ roomId }) => {
      socket.to(roomId).emit("user:stopped-typing");
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return httpServer;
}
