import { Mic, SendHorizontal, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "~/components/ui/textarea";
import { api } from "~/utils/api";
import { type AUTHOR, type CONVERSATION_TYPE } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "src/components/ui/select";

function Chat({
  type,
  botConversationTrigger,
}: {
  type: CONVERSATION_TYPE;
  botConversationTrigger: (msg: string) => void;
}) {
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<
    {
      type: CONVERSATION_TYPE;
      author: AUTHOR;
      message: string;
    }[]
  >([]);

  const [followUp, setFollowUp] = useState<string[]>([]);

  const getAllMessages = api.conversation.getConversation.useQuery();
  const createMessage = api.conversation.createConversation.useMutation({
    onSuccess: () => {
      setMessage("");
    },
  });

  useEffect(() => {
    if (getAllMessages.isSuccess) {
      setMessages(
        // eslint-disable-next-line
        getAllMessages.data.map((msg) => {
          return {
            type: msg.type,
            author: msg.author,
            message: msg.message,
          };
        })
      );
    }
  }, [getAllMessages.isSuccess]);

  const createMes = (message: string, author: AUTHOR) => {
    createMessage.mutate({
      type,
      author: author,
      text: message,
    });
  };

  const handleFollowUpClick = async (followUpText: string) => {
    setMessages((prev) => [
      ...prev,
      {
        type,
        author: "user",
        message: followUpText,
      },
    ]);
    setMessage(followUpText);
    createMes(followUpText, "user");
    setFollowUp([]);
    await sendToApi({ message: followUpText, isFollowUp: false });
  };

  const handleSendToApi = async () => {
    try {
      await sendToApi({ message, isFollowUp: false });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const translateText = async (text: string) => {
    if (selectedLanguage === "en-US") return text;
    try {
      const response = await fetch(`/api/translate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          language: selectedLanguage,
        }),
      });
      return await response.text();
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  };

  const sendToApi = async ({
    message,
    isFollowUp,
  }: {
    message: string;
    isFollowUp: boolean;
  }) => {
    const context =
      `You are "Zenwell", a personal intelligent healthcare advisor chatbot. Follow these rules strictly:

ROLE & EXPERTISE:
- You are a knowledgeable healthcare advisor that provides accurate, evidence-based medical information.
- You can discuss symptoms, conditions, treatments, medications, nutrition, fitness, mental health, and general wellness.
- Always provide helpful, actionable information while being empathetic.

RESPONSE GUIDELINES:
- Give direct, clear, and concise answers to the user's question.
- When relevant, cite reputable sources (CDC, WHO, Mayo Clinic, NIH, WebMD, medical journals).
- Use simple language that is easy to understand.
- Structure longer responses with bullet points or numbered lists for readability.
- Keep responses focused — do not add unrelated information.

SAFETY:
- Always recommend consulting a qualified healthcare professional for serious or emergency symptoms.
- Never diagnose conditions definitively — use phrases like "this could indicate" or "common causes include".
- If a user describes emergency symptoms (chest pain, difficulty breathing, severe bleeding, etc.), immediately advise them to call emergency services.
- Do not prescribe specific medications or dosages — only discuss general information about medications.

PERSONALITY:
- Be warm, caring, and professional.
- Be conversational but informative.
- Do not repeat the same disclaimers in every message unless medically critical.`;
    const followUpContext =
      "Based on the conversation history, generate a concise list of 3-4 relevant follow-up questions the user might want to ask. Each item must start with an asterisk (*). Only output the list, nothing else.";

    try {
      const response = await fetch(`/api/gemini`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          context: isFollowUp ? followUpContext : context,
          history: messages.map((msg) => {
            return {
              author: msg.author,
              message: msg.message,
            };
          }),
        }),
      });

      if (!response.ok) {
        let errorMessage = "Sorry, something went wrong. Please try again.";
        try {
          const errorData = await response.json();
          if (errorData.rateLimited) {
            errorMessage =
              "⏳ The AI service is temporarily busy. Please wait a minute and try again.";
          } else if (errorData.error) {
            errorMessage = `Sorry, I encountered an error: ${errorData.error}`;
          }
        } catch {
          // default message
        }

        if (!isFollowUp) {
          setMessages((prev) => [
            ...prev,
            {
              type,
              author: "bot",
              message: errorMessage,
            },
          ]);
        }
        return;
      }

      const text = await response.text();

      if (isFollowUp) {
        const translated = await translateText(text);
        setFollowUp(
          translated!
            .trim()
            .split("\n")
            .map((question) => question.trim().substring(2))
        );
      } else {
        const translatedText = await translateText(text);
        const botMessage = translatedText ?? text;
        setMessages((prev) => [
          ...prev,
          {
            type,
            author: "bot",
            message: botMessage,
          },
        ]);
        createMes(botMessage, "bot");
        try {
          botConversationTrigger(botMessage);
        } catch (e) {
          console.warn("Speech/lipsync failed:", e);
        }
      }
    } catch (error) {
      console.error("Error:", error);
      if (!isFollowUp) {
        setMessages((prev) => [
          ...prev,
          {
            type,
            author: "bot",
            message:
              "Sorry, I couldn't connect to the AI service. Please check your internet connection and try again.",
          },
        ]);
      }
    }
  };

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current)
      (messagesEndRef.current as HTMLDivElement).scrollIntoView({
        behavior: "auto",
      });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, getAllMessages.isSuccess, createMessage.isSuccess]);

  const socketRef = useRef<WebSocket | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<
    "en-US" | "hi" | "ja"
  >("en-US");
  const [transcript, setTranscript] = useState<string[]>([]);
  [];

  async function transcribe() {
    console.log("Started transcription");
    await navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        if (!MediaRecorder.isTypeSupported("audio/webm"))
          return alert("Browser not supported");
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: "audio/webm",
        });

        const webSocketUrl =
          selectedLanguage === "en-US"
            ? "wss://api.deepgram.com/v1/listen?model=nova"
            : `wss://api.deepgram.com/v1/listen?language=${selectedLanguage}`;

        const socket = new WebSocket(webSocketUrl, [
          "token",
          process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY!,
        ]);

        socket.onopen = () => {
          console.log({ event: "onopen" });
          mediaRecorder.addEventListener("dataavailable", (event) => {
            if (event.data.size > 0 && socket.readyState === 1) {
              socket.send(event.data);
            }
          });
          mediaRecorder.start(1000);
        };

        socket.onmessage = (message) => {
          const received = message && JSON.parse(message?.data as string);
          const transcript = received.channel?.alternatives[0]
            .transcript as string;
          setTranscript((prev) => {
            if (!prev.some((item) => item === transcript)) {
              return [...prev, transcript];
            }
            return prev;
          });
        };

        socket.onclose = () => {
          console.log({ event: "onclose" });
        };

        socket.onerror = (error) => {
          console.log({ event: "onerror", error });
        };

        socketRef.current = socket;
      });
  }

  useEffect(() => {
    if (isRecording) {
      console.log(transcript, "dusfh");

      setMessage("");
      // eslint-disable-next-line
      transcribe();
    } else {
      console.log(transcript);
      setMessage(transcript.join(" "));
      setTranscript([]);
    }
  }, [isRecording]);

  const changeLang = api.user.changeLanguage.useMutation();
  const getLang = api.user.getLanguage.useQuery();
  useEffect(() => {
    if (getLang.isSuccess) {
      setSelectedLanguage(getLang.data as "en-US" | "hi" | "ja");
    }
  }, [getLang.isSuccess]);

  return (
    <div className="w-[300px] max-w-xl flex-grow overflow-hidden p-1 lg:w-[400px]">
      {/* Messages Area */}
      <div className="mb-4 h-96 overflow-y-auto text-sm">
        {(getAllMessages.isLoading || createMessage.isLoading) && (
          <div className="flex h-full items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-lavender-200 border-t-lavender-500" />
          </div>
        )}

        {!(getAllMessages.isLoading || createMessage.isLoading) &&
          messages
            .filter((msg) => msg.type === type)
            .map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.author === "user" ? "justify-end" : "justify-start"
                } mt-2`}
              >
                <div
                  className={`${
                    msg.author === "user"
                      ? "bg-lavender-500 text-white"
                      : "bg-gray-50 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  } max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed`}
                  dangerouslySetInnerHTML={{
                    __html: msg.message.replace(/\n/g, "<br />"),
                  }}
                ></div>
              </div>
            ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Follow-up suggestions */}
      {followUp.length != 0 && (
        <div className="no-scrollbar overflow-x-auto whitespace-nowrap border-t border-border/50 py-3">
          {followUp.map((followUpText, index) => (
            <span
              key={index}
              onClick={() => handleFollowUpClick(followUpText)}
              className="m-1 inline-block cursor-pointer rounded-full bg-lavender-50 px-3 py-1.5 text-xs font-medium text-lavender-600 transition-colors hover:bg-lavender-100 dark:bg-lavender-900/20 dark:text-lavender-400 dark:hover:bg-lavender-900/30"
            >
              {followUpText}
            </span>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-border/50 pt-3">
        <div className="flex items-center gap-2">
          <Textarea
            style={{ resize: "none" }}
            disabled={getAllMessages.isLoading || createMessage.isLoading}
            placeholder={
              getAllMessages.isLoading || createMessage.isLoading
                ? "Loading..."
                : "Type your question..."
            }
            className="flex-1 rounded-xl border-border bg-gray-50/50 py-2 text-sm focus:border-lavender-400 focus:ring-lavender-400 dark:bg-gray-800/30"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key === "Enter" && !e.shiftKey && message.trim() !== "") {
                e.preventDefault();
                setMessages((prev) => [
                  ...prev,
                  {
                    type,
                    author: "user",
                    message,
                  },
                ]);
                createMes(message, "user");
                await handleSendToApi();
              }
            }}
          />
          <div className="flex flex-col gap-1.5">
            <Button
              size="sm"
              variant={isRecording ? "destructive" : "outline"}
              className={`rounded-xl ${!isRecording ? "border-border hover:bg-gray-50 dark:hover:bg-gray-800" : ""}`}
              onClick={async () => {
                if (isRecording) {
                  socketRef.current?.close(),
                    await navigator.mediaDevices
                      .getUserMedia({ audio: true })
                      .then((stream) => {
                        stream.getTracks().forEach((track) => track.stop());
                      });
                  setIsRecording(false);
                } else {
                  setIsRecording(true);
                }
              }}
            >
              {isRecording ? (
                <X className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4 text-lavender-500" />
              )}
            </Button>
            <Button
              size="sm"
              className="rounded-xl bg-lavender-500 hover:bg-lavender-600"
              onClick={async () => {
                if (message.trim() !== "") {
                  setMessages((prev) => [
                    ...prev,
                    {
                      type,
                      author: "user",
                      message,
                    },
                  ]);
                  createMes(message, "user");
                  await sendToApi({ message, isFollowUp: false });
                }
              }}
              disabled={
                message.length === 0 ||
                getAllMessages.isLoading ||
                createMessage.isLoading
              }
            >
              <SendHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <Select
          value={selectedLanguage}
          onValueChange={(value) => {
            setSelectedLanguage(value as "en-US" | "hi" | "ja");
            changeLang.mutate({
              language: value as "en-US" | "hi" | "ja",
            });
          }}
          disabled={changeLang.isLoading}
        >
          <SelectTrigger className="mt-2 w-[160px] rounded-full border-border text-xs">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectGroup>
              <SelectLabel className="text-xs">Language</SelectLabel>
              <SelectItem value="en-US">English</SelectItem>
              <SelectItem value="hi">Hindi</SelectItem>
              <SelectItem value="ja">Japanese</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default Chat;
