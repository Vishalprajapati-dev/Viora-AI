// App.jsx
import "./App.css";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import { MyContext } from "./MyContext";
import { useEffect, useState } from "react";
import { v1 as uuidv1 } from "uuid";

export default function App() {
  const [promt, setPromt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(null);
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);

  // ✅ THEME STATE
  const [theme, setTheme] = useState(
    localStorage.getItem("viora-theme") || "dark"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("viora-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  };

  const startNewChat = () => {
    setPrevChats([]);
    setCurrThreadId(uuidv1());
    setNewChat(true);
  };

  return (
    <MyContext.Provider
      value={{
        promt, setPromt,
        reply, setReply,
        currThreadId, setCurrThreadId,
        prevChats, setPrevChats,
        newChat, setNewChat,
        allThreads, setAllThreads,
        startNewChat,
        theme,
        toggleTheme
      }}
    >
      <div className="app">
        <Sidebar />
        <ChatWindow />
      </div>
    </MyContext.Provider>
  );
}
