import { useState, useEffect, useRef } from 'react'
import io from "socket.io-client"

const socket = io("http://localhost:7777")

export default function App() {
  const [msgs, setMsgs] = useState([]), [input, setInput] = useState("");
  const [room, setRoom] = useState(""), [userId, setUserId] = useState("");
  const [joined, setJoined] = useState(false);
  const scrollRef = useRef();

  // Load saved ID/Room on first boot
  useEffect(() => {
    const savedId = localStorage.getItem("my_chat_id");
    const savedRoom = localStorage.getItem("my_chat_room");
    if (savedId) setUserId(savedId);
    if (savedRoom) setRoom(savedRoom);
  }, []);

  useEffect(() => {
    socket.on("previous_messages", setMsgs);
    socket.on("receive_message", (m) => setMsgs((prev) => [...prev, m]));
    return () => socket.off();
  }, []);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }) }, [msgs]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (room && userId) {
      localStorage.setItem("my_chat_id", userId);
      localStorage.setItem("my_chat_room", room);
      socket.emit("join_room", room);
      setJoined(true);
    }
  };

  const send = (e) => {
    e.preventDefault();
    if (input.trim()) socket.emit("send_message", { room, username: userId, content: input });
    setInput("");
  };

  if (!joined) return (
    <div style={ui.screen}>
      <form onSubmit={handleJoin} style={ui.card}>
        <h2 style={{ margin: "0 0 15px 0" }}>Chat Login</h2>
        <input style={ui.input} placeholder="Your Personal ID (e.g. Raj)" value={userId} onChange={e => setUserId(e.target.value)} />
        <div style={{ height: '10px' }} />
        <input style={ui.input} placeholder="Room Name" value={room} onChange={e => setRoom(e.target.value)} />
        <button style={ui.btn}>Enter Chat</button>
      </form>
    </div>
  );

  return (
    <div style={ui.screen}>
      <div style={ui.chatBox}>
        <div style={ui.header}>
          <b>{room}</b>
          <span style={{ fontSize: '12px' }}>ID: {userId}</span>
          <button onClick={() => { localStorage.clear(); window.location.reload(); }} style={ui.smallBtn}>Logout</button>
        </div>
        <div style={ui.msgArea}>
          {msgs.map((m, i) => (
            <div key={i} style={{ ...ui.row, justifyContent: m.username === userId ? 'flex-end' : 'flex-start' }}>
              <div style={{ ...ui.bubble, background: m.username === userId ? '#007bff' : '#fff', color: m.username === userId ? '#fff' : '#333' }}>
                <small style={{ display: 'block', fontSize: '10px', opacity: 0.7 }}>{m.username}</small>
                {m.content}
              </div>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
        <form onSubmit={send} style={ui.footer}>
          <input style={ui.input} value={input} onChange={e => setInput(e.target.value)} placeholder="Message..." />
          <button style={ui.btn}>Send</button>
        </form>
      </div>
    </div>
  );
}

const ui = {
  screen: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#e5ddd5', fontFamily: 'sans-serif' },
  card: { background: '#fff', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' },
  chatBox: { width: '400px', height: '85vh', background: '#efeae2', borderRadius: '10px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 10px 20px rgba(0,0,0,0.15)' },
  header: { padding: '10px 15px', background: '#075e54', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  msgArea: { flex: 1, overflowY: 'auto', padding: '15px', display: 'flex', flexDirection: 'column', gap: '8px' },
  row: { display: 'flex', width: '100%' },
  bubble: { maxWidth: '80%', padding: '7px 12px', borderRadius: '8px', fontSize: '14px', boxShadow: '0 1px 1px rgba(0,0,0,0.1)' },
  footer: { padding: '10px', display: 'flex', gap: '8px', background: '#f0f0f0' },
  input: { flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc', outline: 'none' },
  btn: { padding: '10px 20px', background: '#075e54', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  smallBtn: { background: 'none', border: '1px solid #fff', color: '#fff', fontSize: '10px', cursor: 'pointer', borderRadius: '3px' }
}