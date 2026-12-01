import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Video,
  VideoOff,
  PhoneCall,
  FileText,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useToast } from '../common/ToastProvider';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';

const ICE_SERVERS = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export default function ConsultationRoom() {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [notes, setNotes] = useState('');
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [callStatus, setCallStatus] = useState('Ready to connect');

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);

  useEffect(() => {
    api
      .get(`/appointments/${id}`)
      .then((res) => {
        const apt = res.data.appointment;
        setAppointment(apt);
        setMessages(apt.chatMessages || []);
        setNotes(apt.consultationNotes || '');
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Unable to open consultation room'));
        navigate(-1);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const cleanupCall = () => {
    peerRef.current?.close();
    peerRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setInCall(false);
    setCallStatus('Call ended');
  };

  const ensurePeerConnection = async (audioOnly = false) => {
    if (!localStreamRef.current) {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: !audioOnly,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setCamOn(!audioOnly);
      setMicOn(true);
    }

    if (!peerRef.current) {
      const pc = new RTCPeerConnection(ICE_SERVERS);
      localStreamRef.current.getTracks().forEach((track) => pc.addTrack(track, localStreamRef.current));

      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
        setCallStatus('Connected');
      };

      pc.onicecandidate = (event) => {
        if (event.candidate && socket && appointment) {
          socket.emit('webrtc:ice-candidate', {
            roomId: appointment.roomId,
            candidate: event.candidate,
          });
        }
      };

      peerRef.current = pc;
    }

    return peerRef.current;
  };

  useEffect(() => {
    if (!socket || !appointment) return;

    socket.emit('consultation:join', { appointmentId: appointment._id });

    const onChat = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    const onPeerJoined = () => {
      setCallStatus('Participant joined the room');
    };

    const onOffer = async ({ offer }) => {
      try {
        const pc = await ensurePeerConnection(appointment.consultationType === 'audio');
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', { roomId: appointment.roomId, answer });
        setInCall(true);
        setCallStatus('Connected');
      } catch (err) {
        toast.error('Unable to access camera/microphone for incoming call');
      }
    };

    const onAnswer = async ({ answer }) => {
      if (peerRef.current) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer));
        setCallStatus('Connected');
      }
    };

    const onIce = async ({ candidate }) => {
      if (peerRef.current && candidate) {
        try {
          await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch {
          // Ignore stale ICE
        }
      }
    };

    socket.on('consultation:chat', onChat);
    socket.on('consultation:peer-joined', onPeerJoined);
    socket.on('webrtc:offer', onOffer);
    socket.on('webrtc:answer', onAnswer);
    socket.on('webrtc:ice-candidate', onIce);

    return () => {
      socket.emit('consultation:leave', { roomId: appointment.roomId });
      socket.off('consultation:chat', onChat);
      socket.off('consultation:peer-joined', onPeerJoined);
      socket.off('webrtc:offer', onOffer);
      socket.off('webrtc:answer', onAnswer);
      socket.off('webrtc:ice-candidate', onIce);
      cleanupCall();
    };
  }, [socket, appointment?._id]);

  const startCall = async (audioOnly = false) => {
    try {
      const pc = await ensurePeerConnection(audioOnly);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket?.emit('webrtc:offer', { roomId: appointment.roomId, offer });
      setInCall(true);
      setCallStatus(audioOnly ? 'Audio calling participant...' : 'Video calling participant...');
    } catch {
      toast.error('Please allow microphone/camera permissions in your browser to start the call.');
    }
  };

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()?.[0];
    if (track) {
      track.enabled = !track.enabled;
      setMicOn(track.enabled);
    }
  };

  const toggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks()?.[0];
    if (track) {
      track.enabled = !track.enabled;
      setCamOn(track.enabled);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    try {
      const text = chatInput.trim();
      setChatInput('');
      await api.post(`/appointments/${id}/chat`, { text });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send message'));
    }
  };

  const saveNotesAndComplete = async (markCompleted = false) => {
    try {
      const { data } = await api.patch(`/appointments/${id}`, {
        consultationNotes: notes,
        ...(markCompleted ? { status: 'completed' } : {}),
      });
      setAppointment(data.appointment);
      toast.success(markCompleted ? 'Consultation marked completed' : 'Consultation notes saved');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update consultation'));
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Entering consultation room..." />;
  if (!appointment) return null;

  const isDoctor = user?.role === 'doctor';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary py-2 px-3">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                Consultation Room • {appointment.appointmentCode}
              </h1>
              <StatusBadge status={appointment.status} />
            </div>
            <p className="text-xs text-slate-500">
              Doctor: {appointment.doctorId?.fullName} • Patient: {appointment.patientId?.fullName} • {appointment.date} at {appointment.timeSlot}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!inCall ? (
            <>
              <button onClick={() => startCall(false)} className="btn-primary py-2">
                <Video className="h-4 w-4" /> Start Video Call
              </button>
              <button onClick={() => startCall(true)} className="btn-blue py-2">
                <PhoneCall className="h-4 w-4" /> Audio Only
              </button>
            </>
          ) : (
            <>
              <button onClick={toggleMic} className="btn-secondary py-2">
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-rose-600" />}
              </button>
              <button onClick={toggleCam} className="btn-secondary py-2">
                {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4 text-rose-600" />}
              </button>
              <button onClick={cleanupCall} className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700">
                <PhoneOff className="h-4 w-4" /> End Call
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Video & Notes */}
        <div className="space-y-6 lg:col-span-8">
          <div className="card-surface overflow-hidden bg-slate-900 p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
              <span>WebRTC Media Stream</span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5">{callStatus}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative aspect-video rounded-xl bg-slate-800 overflow-hidden">
                <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
                <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-[11px] text-white">
                  Remote Participant
                </span>
              </div>
              <div className="relative aspect-video rounded-xl bg-slate-800 overflow-hidden">
                <video ref={localVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-[11px] text-white">
                  You ({user?.fullName})
                </span>
              </div>
            </div>
          </div>

          {/* Clinical Notes (Doctor Editable, Patient Read-Only) */}
          <div className="card-surface p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-teal-600" />
              Consultation Instructions & Clinical Notes
            </div>
            <p className="mt-1 text-xs text-slate-500">Reason: {appointment.reason}</p>
            {isDoctor ? (
              <div className="mt-3 space-y-3">
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field"
                  placeholder="Enter clinical observations and instructions for the patient..."
                />
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => saveNotesAndComplete(false)} className="btn-secondary py-2">
                    Save Notes
                  </button>
                  <button onClick={() => saveNotesAndComplete(true)} className="btn-primary py-2">
                    Save & Mark Completed
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 min-h-[80px]">
                {notes || 'No consultation instructions recorded yet.'}
              </div>
            )}
          </div>
        </div>

        {/* Real-time Consultation Chat */}
        <div className="card-surface flex h-[540px] flex-col lg:col-span-4">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Consultation Chat</h2>
            <p className="text-xs text-slate-500">Encrypted real-time participant messaging</p>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-8">No messages yet. Start the conversation.</p>
            ) : (
              messages.map((m, idx) => {
                const mine = String(m.senderId) === String(user?._id);
                return (
                  <div key={m._id || idx} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-slate-400 mb-0.5">{m.senderName}</span>
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                        mine ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type a message..."
              className="input-field py-2 text-xs"
            />
            <button type="submit" className="btn-primary py-2 px-3">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

