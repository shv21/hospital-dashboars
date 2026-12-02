import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/tokens.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { setSocketIO } from './notificationService.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { getAllowedOrigins } from '../config/cors.js';

export function initializeSocketServer(httpServer) {
  const allowedOrigins = getAllowedOrigins();

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  setSocketIO(io);

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.sub);
      if (!user || !user.isActive) return next(new Error('Unauthorized'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user._id);
    socket.join(`user:${userId}`);

    socket.on('consultation:join', async ({ appointmentId }) => {
      try {
        const apt = await Appointment.findById(appointmentId)
          .populate('doctorId', 'userId')
          .populate('patientId', 'userId');
        if (!apt) return;

        const isAdmin = ADMIN_ROLES.includes(socket.user.role);
        const isPatient = String(apt.patientId?.userId) === userId;
        const isDoctor = String(apt.doctorId?.userId) === userId;
        if (!isAdmin && !isPatient && !isDoctor) {
          socket.emit('consultation:error', { message: 'Unauthorized for consultation room' });
          return;
        }

        const room = `consultation:${apt.roomId}`;
        socket.join(room);
        socket.to(room).emit('consultation:peer-joined', {
          userId,
          fullName: socket.user.fullName,
          role: socket.user.role,
        });
      } catch {
        // Ignore malformed join
      }
    });

    socket.on('webrtc:offer', ({ roomId, offer }) => {
      socket.to(`consultation:${roomId}`).emit('webrtc:offer', { offer, from: userId });
    });

    socket.on('webrtc:answer', ({ roomId, answer }) => {
      socket.to(`consultation:${roomId}`).emit('webrtc:answer', { answer, from: userId });
    });

    socket.on('webrtc:ice-candidate', ({ roomId, candidate }) => {
      socket.to(`consultation:${roomId}`).emit('webrtc:ice-candidate', { candidate, from: userId });
    });

    socket.on('consultation:leave', ({ roomId }) => {
      socket.leave(`consultation:${roomId}`);
      socket.to(`consultation:${roomId}`).emit('consultation:peer-left', { userId });
    });
  });

  return io;
}

