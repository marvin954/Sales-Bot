import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "wouter";
import { 
  useGetOpenaiConversation, 
  getGetOpenaiConversationQueryKey,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Send, User, Bot, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

type StreamMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export default function Chat() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const convId = parseInt(conversationId || "0", 10);
  
  const { data: conversation, isLoading } = useGetOpenaiConversation(convId, { 
    query: { enabled: !!convId, queryKey: getGetOpenaiConversationQueryKey(convId) } 
  });

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<StreamMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  // Initialize messages from conversation data
  useEffect(() => {
    if (conversation?.messages && !initialized.current) {
      setMessages(conversation.messages.map(m => ({
        id: m.id.toString(),
        role: m.role as "user" | "assistant",
        content: m.content,
        createdAt: m.createdAt
      })));
      initialized.current = true;
      scrollToBottom();
    }
  }, [conversation]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current;
      setTimeout(() => {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }, 50);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = input;
    setInput("");
    
    // Add optimistic user message
    const tempUserId = `user-${Date.now()}`;
    setMessages(prev => [...prev, {
      id: tempUserId,
      role: "user",
      content: userMessage,
      createdAt: new Date().toISOString()
    }]);
    
    setIsStreaming(true);
    scrollToBottom();

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/openai/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      const tempAsstId = `asst-${Date.now()}`;
      setMessages(prev => [...prev, {
        id: tempAsstId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString()
      }]);

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last partial line in the buffer
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (!dataStr) continue;
            
            try {
              const chunk = JSON.parse(dataStr);
              if (chunk.content) {
                setMessages(prev => prev.map(m => 
                  m.id === tempAsstId 
                    ? { ...m, content: m.content + chunk.content }
                    : m
                ));
                scrollToBottom();
              }
              if (chunk.done) {
                break;
              }
            } catch (err) {
              console.error("Failed to parse SSE chunk", err);
            }
          }
        }
      }
    } catch (error) {
      console.error("Stream failed", error);
    } finally {
      setIsStreaming(false);
      scrollToBottom();
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="h-16 border-b flex items-center px-6">
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="flex-1 p-6 space-y-6">
          <Skeleton className="h-24 max-w-lg ml-auto rounded-xl rounded-tr-sm" />
          <Skeleton className="h-32 max-w-lg mr-auto rounded-xl rounded-tl-sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-screen bg-background relative">
      {/* Header */}
      <header className="h-16 border-b border-border bg-card/80 backdrop-blur shrink-0 flex items-center justify-between px-4 md:px-6 z-10">
        <div className="flex items-center gap-4">
          <Link href={conversation?.leadId ? `/leads/${conversation.leadId}` : "/leads"}>
            <Button variant="ghost" size="icon" className="-ml-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft size={18} />
            </Button>
          </Link>
          <div>
            <h2 className="font-semibold tracking-tight">{conversation?.title || "Sales Call"}</h2>
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <span>Agent Conversation</span>
              {conversation?.createdAt && (
                <>
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span>{format(new Date(conversation.createdAt), "MMM d, h:mm a")}</span>
                </>
              )}
            </div>
          </div>
        </div>
        {conversation?.leadId && (
          <Badge variant="outline" className="hidden sm:inline-flex bg-background">
            Lead #{conversation.leadId}
          </Badge>
        )}
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 pb-32"
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && !isStreaming ? (
            <div className="text-center py-20 text-muted-foreground">
              <div className="bg-muted size-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot size={24} className="text-primary" />
              </div>
              <p className="font-medium text-foreground">Start the conversation</p>
              <p className="text-sm mt-1">The AI sales agent is ready to engage with the prospect.</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div 
                key={msg.id || i} 
                className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`shrink-0 size-8 rounded-full flex items-center justify-center ${
                  msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
                }`}>
                  {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`flex flex-col gap-1 max-w-[85%] ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}>
                  <div className={`px-4 py-3 text-sm ${
                    msg.role === "user" 
                      ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm" 
                      : "bg-muted text-foreground rounded-2xl rounded-tl-sm border"
                  }`}>
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-background/50 prose-pre:border">
                        {msg.content || (isStreaming && i === messages.length - 1 ? (
                          <span className="inline-block w-2 h-4 bg-primary animate-pulse" />
                        ) : null)}
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}
                  </div>
                  <div className="text-[10px] text-muted-foreground px-1">
                    {msg.createdAt && format(new Date(msg.createdAt), "h:mm a")}
                  </div>
                </div>
              </div>
            ))
          )}
          <div className="h-4" /> {/* Spacer */}
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background to-transparent pt-10 pb-4 px-4 md:px-6 z-10">
        <div className="max-w-3xl mx-auto">
          <form 
            onSubmit={handleSend}
            className="relative flex items-end gap-2 bg-card border shadow-sm rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-primary/50 transition-shadow p-2"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type your message as the prospect..."
              className="min-h-[44px] max-h-[200px] border-0 focus-visible:ring-0 shadow-none resize-none px-3 py-3"
              disabled={isStreaming}
            />
            <div className="shrink-0 p-1">
              <Button 
                type="submit" 
                size="icon" 
                disabled={!input.trim() || isStreaming}
                className={`rounded-lg transition-all ${input.trim() && !isStreaming ? 'bg-primary' : 'bg-muted text-muted-foreground'}`}
              >
                {isStreaming ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </Button>
            </div>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">
              AI Sales Agent Engine Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}