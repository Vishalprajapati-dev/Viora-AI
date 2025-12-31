// Sidebar.jsx
import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";

export default function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    currThreadId,
    setCurrThreadId,
    setPrevChats,
    setNewChat,
    startNewChat,
  } = useContext(MyContext);

  const token = localStorage.getItem("viora-token");

  // Fetch all threads
  const fetchThreads = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/threads", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAllThreads(data);
    } catch (err) {
      console.error("fetchThreads error:", err);
    }
  };

 useEffect(() => {
  fetchThreads();

  const handler = () => {
    fetchThreads();
  };

  window.addEventListener("threads-updated", handler);
  return () => window.removeEventListener("threads-updated", handler);
}, []);


  // Load a thread
  const changeThread = async (id) => {
  if (!id) return;

  try {
    // 🔥 RESET CURRENT CHAT STATE
    setPrevChats([]);
    setNewChat(false);
    setCurrThreadId(id);

    const res = await fetch(
      `http://localhost:3000/api/thread/${id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const data = await res.json();
    setPrevChats(data.messages || []);
  } catch (err) {
    console.error("changeThread error:", err);
  }
};




  // Delete a thread
  const deleteThread = async (id) => {
  if (!id) return; // 🛑 STOP undefined

  try {
    await fetch(`http://localhost:3000/api/thread/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setAllThreads((prev) => prev.filter((t) => t._id !== id));

    if (currThreadId === id) {
      setCurrThreadId(null);
      setPrevChats([]);
      setNewChat(true);
    }
  } catch (err) {
    console.error("deleteThread error:", err);
  }
};


  return (
    <section className="sidebar">
      <button onClick={startNewChat}>
        <img src="src/assets/OwnLogo.png" className="logo" />
        <i className="fa-solid fa-pen-to-square"></i>
      </button>

     <ul className="history">
  {allThreads.length > 0 ? (
    allThreads.map((thread) => {
      // 🛑 GUARD: if no _id, don’t render clickable item
      if (!thread?._id) return null;

      return (
       <li
      key={thread._id}
      onClick={() => changeThread(thread._id)}
      className={thread._id === currThreadId ? "highLighted" : ""}
    >
          {thread.title || "New Chat"}

          <i
            className="fa-regular fa-trash-can"
            onClick={(e) => {
              e.stopPropagation();
              deleteThread(thread._id);
            }}
          />
        </li>
      );
    })
  ) : (
    <li key="empty" style={{ opacity: 0.5 }}>
      No chats yet
    </li>
  )}
</ul>


      <div className="sign-in">
        <p>By Vishal ♥</p>
      </div>
    </section>
  );
}
