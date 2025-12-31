// ChatWindow.jsx
import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { useContext, useState } from "react";
import { RingLoader } from "react-spinners";
import { MyContext } from "./MyContext.jsx";

// import { v1 as uuidv1 } from "uuid";

export default function ChatWindow() {
const { theme, toggleTheme } = useContext(MyContext);

  const {
    promt,
    setPromt,
    reply,
    setReply,
    currThreadId,
    setCurrThreadId,
    prevChats,
    setPrevChats,
    newChat,
    setNewChat,
  } = useContext(MyContext);

  const [loading, setLoading] = useState(false);
  const [isOpen , setIsOpen] = useState(false);

const getReply = async () => {
  const trimmed = promt.trim();
  if (!trimmed) return;

  let threadId = currThreadId;

  // ✅ CREATE NEW THREAD ONLY WHEN STARTING NEW CHAT
  if (newChat || !currThreadId) {
    threadId = null; // 🔥 FORCE backend to create new thread
    setNewChat(false);
  }

  setLoading(true);

  try {
    const res = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: trimmed,
        threadId, // 👈 null = new thread
      }),
    });

    const data = await res.json();

    setCurrThreadId(data.threadId); // 🔥 IMPORTANT

    setPrevChats((prev) => [
      ...prev,
      { role: "user", content: trimmed },
      { role: "assistant", content: data.output },
    ]);

    window.dispatchEvent(new Event("threads-updated"));

    setPromt("");
  } catch (err) {
    console.error("getReply error:", err);
  } finally {
    setLoading(false);
  }
};


  let handleProfileClick = () =>{
    setIsOpen(!isOpen);
  }
   
  return (
    <div className="chatWindow">
      <div className="navbar">
        <span className="logButton">
          Viora-AI <i className="fa-solid fa-chevron-down"></i>
        </span>
        
        {/* theme feature */}
        <button className="theme-toggle" onClick={toggleTheme}>
  {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
</button>

         <div className="userIconDiv" onClick={handleProfileClick}>
        <span className="userIcon">
           <i className="fa-solid fa-user"></i>
          </span>
        </div>
      </div>

      {
        isOpen && 
          <div className="dropDown">
          <div className="dropDownItems"><i className="fa-solid fa-gear"></i> setting</div>
          <div className="dropDownItems"><i className="fa-solid fa-cloud-arrow-up"></i> upGradeplan</div>
          <div className="dropDownItems"><i className="fa-solid fa-right-from-bracket"></i> Log Out</div>
        </div>
      }


      {loading && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
          <RingLoader color="#fff" loading={loading} />
        </div>
      )}

      
      <Chat />

      <div className="chatInput">
        <div className="inputBox">
          <input
            placeholder="Ask anything"
            value={promt}
            onChange={(e) => setPromt(e.target.value)}
            onKeyDown={(e) => (e.key === "Enter" ? getReply() : null)}
          />
          <div id="submit" onClick={getReply}>
            <i className="fa-solid fa-paper-plane"></i>
          </div>
        </div>
        <p className="info">
          Viora-AI can mistake. check important info. See Cookie Preferences
        </p>
      </div>
    </div>
  );
}
