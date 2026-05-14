import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import authRouter from './auth.js';
import { authenticateToken, authorizeAdmin } from './middleware.js';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const prisma = new PrismaClient();
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initAdmin = async () => {
  try {
    const adminEmail = 'admin@videochat.com';
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await prisma.user.create({
        data: {
          email: adminEmail,
          password: hashedPassword,
          name: 'System Admin',
          role: 'ADMIN',
        }
      });
      console.log('Default admin created: admin@videochat.com / admin123');
    }
  } catch (e) {
    console.error('Error initializing admin:', e);
  }
};
initAdmin();

const svc = new RoomServiceClient(
  process.env.LIVEKIT_URL || '',
  process.env.LIVEKIT_API_KEY || '',
  process.env.LIVEKIT_API_SECRET || ''
);

app.use(cors());
app.use(express.json());

app.use('/auth', authRouter);

// LiveKit Token Generation Endpoint
app.get('/getToken', async (req, res) => {
  const room = req.query.room as string;
  const username = req.query.username as string;

  if (!room || !username) {
    return res.status(400).json({ error: 'Missing room or username' });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    return res.status(500).json({ error: 'LiveKit credentials not configured' });
  }

  try {
    const roomData = await prisma.room.findUnique({
      where: { id: room }
    });

    const userId = req.query.userId as string; // Optional, sent by logged-in users

    // Password Check
    if (roomData?.password) {
      const providedPassword = req.query.password as string;
      if (providedPassword !== roomData.password) {
        return res.status(401).json({ error: 'Incorrect password' });
      }
    }

    // Knock Check for Private Rooms
    if (roomData?.visibility === 'PRIVATE' && roomData.hostId !== userId) {
      // Check if user has an accepted knock
      const knock = await prisma.knock.findFirst({
        where: { roomId: room, username, status: 'ACCEPTED' },
        orderBy: { createdAt: 'desc' }
      });
      if (!knock) {
        return res.status(402).json({ error: 'KNOCK_REQUIRED' });
      }
    }

    // IP Ban Check
    const userIp = (req.headers['x-forwarded-for'] as string) || req.ip || '';
    const isBannedIp = await prisma.bannedIP.findFirst({
      where: { ip: String(userIp) }
    });
    if (isBannedIp) {
      return res.status(403).json({ error: 'YOUR_IP_IS_BANNED' });
    }

    // Expiration Check
    if (roomData?.expiresAt && new Date(roomData.expiresAt) < new Date()) {
      return res.status(410).json({ error: 'ROOM_EXPIRED' });
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: username,
    });

    at.addGrant({ 
      roomJoin: true, 
      room: room, 
      canPublish: true, 
      canSubscribe: true 
    });

    const token = await at.toJwt();
    
    // Join Alert
    if (roomData?.visibility === 'PUBLIC') {
      const count = (await svc.listParticipants(room)).length + 1;
      sendTelegramAlert(`👤 <b>${username}</b> ist dem Raum <b>${roomData.name}</b> beigetreten. (Teilnehmer: ${count})`);
    }

    res.json({ token, url: wsUrl });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// Create Room Endpoint
app.post('/rooms', async (req, res) => {
  const { name, description, hostId, password, visibility, expiresAt } = req.body;
  
  try {
    // 1-Raum-Limit: Deactivate all previously active rooms for this user
    await prisma.room.updateMany({
      where: { hostId, isActive: true },
      data: { isActive: false }
    });

    const room = await prisma.room.create({
      data: {
        name,
        description,
        hostId,
        password: password || null,
        visibility: visibility || 'PUBLIC',
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    // Trigger Telegram alert for public rooms
    if ((visibility || 'PUBLIC') === 'PUBLIC') {
      const host = await prisma.user.findUnique({ where: { id: hostId }, select: { name: true } });
      const appUrl = process.env.APP_URL || 'http://localhost:5173';
      sendTelegramAlert(
        `🎥 <b>Neuer öffentlicher Raum geöffnet!</b>\n\n📌 <b>${name}</b>\n👤 Host: ${host?.name || 'Unbekannt'}\n🔗 ${appUrl}/room/${room.id}`
      );
    }

    res.json(room);
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

// List Rooms Endpoint
app.get('/rooms', async (req, res) => {
  try {
    const now = new Date();
    // Only return active and PUBLIC rooms for the general lobby, excluding expired ones
    const rooms = await prisma.room.findMany({
      where: { 
        isActive: true, 
        visibility: 'PUBLIC',
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } }
        ]
      },
      include: { host: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(rooms);
  } catch (error) {
    console.error('Error listing rooms:', error);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

// Leave Room (Auto-Close Logic)
app.post('/rooms/:id/leave', async (req, res) => {
  const { id } = req.params;
  try {
    const roomData = await prisma.room.findUnique({ where: { id } });
    if (roomData) {
      const participants = await svc.listParticipants(id).catch(() => []);
      if (participants.length <= 1) {
        await prisma.room.update({
          where: { id },
          data: { isActive: false }
        });
        console.log(`Room ${id} auto-closed as it is empty.`);
        if (roomData.visibility === 'PUBLIC') {
          sendTelegramAlert(`🚪 Raum <b>${roomData.name}</b> wurde geschlossen.`);
        }
      } else {
        if (roomData.visibility === 'PUBLIC') {
          sendTelegramAlert(`👋 Ein Teilnehmer hat den Raum <b>${roomData.name}</b> verlassen. (Teilnehmer: ${participants.length - 1})`);
        }
      }
    }
    res.json({ success: true });
  } catch (e) {
    console.error('Error on leave:', e);
    res.status(500).json({ error: 'Failed to process leave' });
  }
});

// Knocking Endpoints
app.post('/rooms/:id/knock', async (req, res) => {
  const { id } = req.params;
  const { username } = req.body;
  try {
    const knock = await prisma.knock.create({
      data: { roomId: id, username, status: 'PENDING' }
    });
    res.json(knock);
  } catch (e) {
    res.status(500).json({ error: 'Failed to knock' });
  }
});

app.get('/rooms/:id/knocks', async (req, res) => {
  const { id } = req.params;
  try {
    const knocks = await prisma.knock.findMany({ where: { roomId: id, status: 'PENDING' } });
    res.json(knocks);
  } catch (e) {
    res.status(500).json({ error: 'Failed to get knocks' });
  }
});

app.post('/rooms/:id/knock/:knockId/resolve', async (req, res) => {
  const { knockId } = req.params;
  const { status } = req.body; // ACCEPTED or REJECTED
  try {
    await prisma.knock.update({ where: { id: knockId }, data: { status } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to resolve knock' });
  }
});

app.get('/rooms/:id/knock/status', async (req, res) => {
  const { id } = req.params;
  const { username } = req.query;
  try {
    const knock = await prisma.knock.findFirst({
      where: { roomId: id, username: String(username) },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ status: knock?.status || 'NONE' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to get knock status' });
  }
});

// Admin Endpoints
app.get('/stats', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const userCount = await prisma.user.count();
    const roomCount = await prisma.room.count({ where: { isActive: true } });
    const banCount = await prisma.user.count({ where: { role: 'BANNED' } });
    
    res.json({
      users: userCount,
      activeRooms: roomCount,
      bans: banCount,
      reports: 0
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.get('/users', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/ban', authenticateToken, authorizeAdmin, async (req, res) => {
  const { userId } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role: 'BANNED' }
    });

    // Kick from LiveKit
    const activeRooms = await prisma.room.findMany({ where: { isActive: true } });
    for (const room of activeRooms) {
      try {
        await svc.removeParticipant(room.id, user.name || user.email);
      } catch (e) {
        // Participant might not be in this room, ignore
      }
    }

    res.json({ message: 'User banned and kicked from all rooms' });
  } catch (error) {
    console.error('Error banning user:', error);
    res.status(500).json({ error: 'Failed to ban user' });
  }
});

app.post('/update-role', authenticateToken, authorizeAdmin, async (req, res) => {
  const { userId, role } = req.body;
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role }
    });
    res.json({ message: `Role updated to ${role}` });
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

app.post('/reports', async (req, res) => {
  const { targetUserId, reporterId, reason } = req.body;
  try {
    const report = await prisma.report.create({
      data: { targetUserId, reporterId, reason }
    });
    // Auto-suspend if too many reports
    await checkAutoSuspend(targetUserId);
    res.json(report);
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

app.get('/admin/reports', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

app.post('/reports/:id/status', authenticateToken, authorizeAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await prisma.report.update({
      where: { id: String(id) },
      data: { status }
    });
    res.json({ message: `Report updated to ${status}` });
  } catch (error) {
    console.error('Error updating report status:', error);
    res.status(500).json({ error: 'Failed to update report status' });
  }
});

app.get('/profile/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, bio: true, profilePic: true, socialLinks: true, role: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

app.put('/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, bio, profilePic, socialLinks } = req.body;
  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { name, bio, profilePic, socialLinks },
      select: { id: true, name: true, bio: true, profilePic: true, socialLinks: true, role: true }
    });
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Auto-ban: check if user should be auto-suspended after too many reports
const checkAutoSuspend = async (targetUserId: string) => {
  const reportCount = await prisma.report.count({
    where: { targetUserId, status: 'PENDING' }
  });
  if (reportCount >= 3) {
    await prisma.user.update({
      where: { id: targetUserId },
      data: { role: 'SUSPENDED' }
    });
    console.log(`User ${targetUserId} auto-suspended after ${reportCount} reports`);
  }
};

// Override /reports to also trigger auto-suspend check
app.post('/reports/check-suspend', async (req, res) => {
  const { targetUserId } = req.body;
  try {
    await checkAutoSuspend(targetUserId);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to check suspend' });
  }
});

// Live-Status: track which users are currently in a room
app.post('/users/:id/live-status', async (req, res) => {
  const { id } = req.params;
  const { isLive, roomId } = req.body;
  try {
    // Store live status in socialLinks field as JSON (quick solution without schema change)
    const user = await prisma.user.findUnique({ where: { id }, select: { socialLinks: true } });
    let data: any = {};
    try { data = user?.socialLinks ? JSON.parse(user.socialLinks) : {}; } catch {}
    if (typeof data !== 'object' || Array.isArray(data)) data = {};
    data.isLive = isLive;
    data.liveRoomId = isLive ? roomId : null;
    await prisma.user.update({
      where: { id },
      data: { socialLinks: JSON.stringify(data) }
    });
    res.json({ success: true });
  } catch (e) {
    console.error('Failed to update live status:', e);
    res.status(500).json({ error: 'Failed to update live status' });
  }
});

// Profile Stats: return room count for a user
app.get('/profile/:id/stats', async (req, res) => {
  const { id } = req.params;
  try {
    const roomCount = await prisma.room.count({ where: { hostId: id } });
    const activeRoom = await prisma.room.findFirst({ where: { hostId: id, isActive: true } });
    res.json({ totalRooms: roomCount, isLive: !!activeRoom, liveRoomId: activeRoom?.id || null });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Mute/Unmute participant (Host only)
app.post('/rooms/:roomId/mute', async (req, res) => {
  const { roomId } = req.params;
  const { identity, muted } = req.body; // muted = true to mute, false to unmute
  try {
    await svc.mutePublishedTrack(roomId, identity, '', muted);
    res.json({ success: true });
  } catch (e: any) {
    // If muting fails (no track), still return success gracefully
    console.error('Mute error:', e?.message);
    res.json({ success: false, error: e?.message });
  }
});

// Update Participant Metadata (Host/Co-Host only)
app.post('/rooms/:roomId/update-metadata', async (req, res) => {
  const { roomId } = req.params;
  const { identity, metadata: newMetadata } = req.body;
  try {
    const participant = await svc.getParticipant(roomId, identity);
    let currentMetadata: any = {};
    try { currentMetadata = participant.metadata ? JSON.parse(participant.metadata) : {}; } catch {}
    
    const mergedMetadata = JSON.stringify({ ...currentMetadata, ...newMetadata });
    await svc.updateParticipant(roomId, identity, mergedMetadata);
    res.json({ success: true });
  } catch (e: any) {
    console.error('Metadata update error:', e?.message);
    res.status(500).json({ error: e?.message });
  }
});

// IP Ban Endpoint
app.get('/admin/banned-ips', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const bans = await prisma.bannedIP.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(bans);
  } catch (error) {
    console.error('Error fetching banned IPs:', error);
    res.status(500).json({ error: 'Failed to fetch banned IPs' });
  }
});

app.post('/ban-ip', authenticateToken, authorizeAdmin, async (req, res) => {
  const { ip, reason } = req.body;
  try {
    await prisma.bannedIP.create({
      data: { ip, reason }
    });
    res.json({ message: `IP ${ip} banned.` });
  } catch (error) {
    console.error('Error banning IP:', error);
    res.status(500).json({ error: 'Failed to ban IP' });
  }
});

app.post('/unban-ip', authenticateToken, authorizeAdmin, async (req, res) => {
  const { ip } = req.body;
  try {
    await prisma.bannedIP.deleteMany({ where: { ip } });
    res.json({ message: `IP ${ip} unbanned.` });
  } catch (error) {
    console.error('Error unbanning IP:', error);
    res.status(500).json({ error: 'Failed to unban IP' });
  }
});

app.post('/unban', authenticateToken, authorizeAdmin, async (req, res) => {
  const { userId } = req.body;
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: 'USER' }
    });
    res.json({ message: 'User unbanned.' });
  } catch (error) {
    console.error('Error unbanning user:', error);
    res.status(500).json({ error: 'Failed to unban user' });
  }
});

// Telegram Webhook - send alert when a new room is created
const sendTelegramAlert = async (message: string) => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'HTML' })
    });
  } catch (e) {
    console.error('Telegram alert failed:', e);
  }
};

// Serve static frontend in production
app.use(express.static(path.join(__dirname, '../../public')));
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
