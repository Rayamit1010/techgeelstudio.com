"use client";
// Client-only widgets — wrapped here so layout.tsx (Server Component)
// can import this without triggering the "ssr:false in Server Component" error.
import dynamic from "next/dynamic";

const ChatWidget   = dynamic(() => import("@/components/chatbot/ChatWidget"),  { ssr: false });
const LiveVisitors = dynamic(() => import("@/components/common/LiveVisitors"), { ssr: false });

export default function ClientWidgets() {
  return (
    <>
      <ChatWidget />
      <LiveVisitors />
    </>
  );
}
