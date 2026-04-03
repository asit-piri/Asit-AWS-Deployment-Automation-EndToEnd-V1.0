import ChatWindow from "@/components/ChatWindow";

export default function Home() {
  return (
    <main className="h-screen w-screen bg-gray-950 flex items-center justify-center overflow-hidden">
      <div className="w-full h-full max-w-7xl shadow-2xl">
        <ChatWindow />
      </div>
    </main>
  );
}
