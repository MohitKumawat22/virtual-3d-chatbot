import Head from "next/head";
import { MainNav } from "~/components/navbar";
import Chat from "~/components/chat";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "src/components/ui/popover";
import { Button } from "~/components/ui/button";
import { MessageSquare, HeartPulse } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { Environment, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import Avatar from "src/components/3d/avatar2";
import axios from "axios";
import { useEffect, useState } from "react";

interface MessageQueue {
  lipSync: object;
  audio: HTMLAudioElement;
}

export default function SupportPage() {
  const groupConfig = {
    position: [0, -3, 5],
    scale: 2,
  };
  const [messageQueue, setMessageQueue] = useState<MessageQueue[]>([]);

  const botConversationTrigger = async (msg: string) => {
    const url = `/api/speech?text=${encodeURIComponent(msg)}&gender=f`;
    const blob = await (await fetch(url)).blob();
    const audio = new Audio(URL.createObjectURL(blob));
    const formData = new FormData();
    formData.append("audio", new Blob([blob], { type: "audio/mpeg" }));

    const { data } = await axios.post("/api/lipsync", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setMessageQueue((prev) => [{ lipSync: data, audio: audio }, ...prev]);
  };

  const [currentMessage, setCurrentMessage] = useState<MessageQueue | null>(null);

  useEffect(() => {
    if (!currentMessage && messageQueue.length > 0) {
      const { audio, lipSync } = messageQueue[0]!;
      setCurrentMessage({ audio, lipSync });
      audio.addEventListener("ended", () => {
        setCurrentMessage(null);
        setMessageQueue((prev) => prev.slice(1));
      });
    }
    if (currentMessage?.audio && currentMessage.audio.ended && messageQueue.length > 0) {
      const { audio, lipSync } = messageQueue[0]!;
      setCurrentMessage({ audio, lipSync });
      audio.addEventListener("ended", () => {
        setCurrentMessage(null);
        setMessageQueue((prev) => prev.slice(1));
      });
    }
  }, [messageQueue, currentMessage]);

  return (
    <>
      <Head>
        <title>Zenwell — Mental Health Support</title>
        <meta
          name="description"
          content="Get compassionate mental health support from Zenwell. Coping strategies, relaxation techniques, and empathetic companionship."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="relative flex min-h-screen flex-col bg-white dark:bg-gray-950">
        {/* 3D Canvas */}
        <div>
          <Canvas shadows camera={{ position: [0, 0, 8], fov: 43 }}>
            <color attach="background" args={["#fffcf5"]} />
            {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
            {/* @ts-ignore */}
            <Avatar currentMessage={currentMessage} groupConfig={groupConfig} />
            <Environment preset="apartment" />
            <Scene />
          </Canvas>
        </div>

        {/* Overlay */}
        <div className="absolute left-0 top-0 w-full">
          <MainNav />
          <div className="flex-grow p-6 md:p-8">
            <div className="mx-auto max-w-md text-center animate-fade-in">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-200 bg-gold-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-700 dark:border-gold-700/30 dark:bg-gold-700/10 dark:text-gold-400">
                <HeartPulse size={13} />
                Mental Health
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground lg:text-3xl">
                You&apos;re not alone
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Zenwell is here to listen, support, and guide you
              </p>
            </div>
          </div>

          {/* Chat button */}
          <div className="fixed bottom-6 right-6">
            <Popover>
              <PopoverTrigger asChild>
                <Button className="h-12 rounded-full bg-gold-500 px-6 text-sm font-semibold text-white shadow-soft transition-all hover:bg-gold-600 hover:shadow-soft-lg">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Chat with Zenwell
                </Button>
              </PopoverTrigger>
              <PopoverContent className="mb-2 w-full rounded-2xl border-border/50 bg-white shadow-soft-xl dark:bg-gray-900">
                <Chat type="Query" botConversationTrigger={botConversationTrigger} />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </main>
    </>
  );
}

const Scene = () => {
  const viewport = useThree((state) => state.viewport);
  const texture = useTexture("/assets/textures/background2.jpg");
  return (
    <mesh>
      <planeGeometry args={[viewport.width, viewport.height]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
};
