import "./Chat.css";
import { useContext, useEffect, useState } from "react";
import { MyContext } from "./MyContext.jsx";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

export default function Chat() {
  const { newChat, prevChats } = useContext(MyContext);
  const [latestReply, setLatestReply] = useState(null);

  // 🔥 RESET animation when switching threads
  useEffect(() => {
    setLatestReply(null);
  }, [prevChats.length === 0]);

  // Typing animation ONLY for newest assistant message
  useEffect(() => {
    if (!prevChats || prevChats.length === 0) return;

    const last = prevChats[prevChats.length - 1];

    if (last.role !== "assistant") return;

    const words = last.content.split(" ");
    let index = 0;

    setLatestReply("");

    const interval = setInterval(() => {
      setLatestReply(words.slice(0, index + 1).join(" "));
      index++;
      if (index >= words.length) clearInterval(interval);
    }, 40);

    return () => clearInterval(interval);
  }, [prevChats]);

  // 🔥 STATIC messages = all except last assistant
  const staticChats =
    prevChats.length > 0
      ? prevChats.slice(0, -1)
      : [];

  return (
    <>
      {newChat && <h1>Start a New Chat!</h1>}

      <div className="Chats">
        {staticChats.map((chat, index) => (
          <div
            key={`${chat.role}-${index}`}
            className={chat.role === "user" ? "userDiv" : "aiDiv"}
          >
            {chat.role === "user" ? (
              <p className="userMessage">{chat.content}</p>
            ) : (
              <div className="aiMessages">
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                  {chat.content}
                </ReactMarkdown>
              </div>
            )}
          </div>
        ))}

        {latestReply !== null && (
          <div className="aiDiv">
            <div className="aiMessages">
              <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                {latestReply}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
