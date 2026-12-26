"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type RecommendedProduct = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  totalSales: number;
  sellerName: string;
  image: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  products?: RecommendedProduct[];
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://localhost:5000";

const suggestions = [
  "Recommend your best-selling products",
  "I need a template under $50",
  "Show me highly rated products",
];

export default function AiFinderPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! Tell me what kind of digital product you are looking for.",
    },
  ]);

  async function sendMessage(messageText: string) {
    const message = messageText.trim();
    if (!message || loading) return;

    setMessages((previous) => [...previous, { role: "user", text: message }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI chat failed.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply,
          products: data.recommendedProducts ?? [],
        },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Sorry, AI is unavailable right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <main className="mx-auto w-full max-w-5xl bg-background px-4 py-10 text-foreground">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">AI Product Finder</h1>
        <p className="mt-2 text-muted-foreground">
          Describe what you need and Gemini will recommend real PixelMart products.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap justify-center gap-2">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => sendMessage(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </div>

      <Card className="bg-card text-card-foreground">
        <CardContent className="space-y-5 p-5">
          {messages.map((message, index) => (
            <div key={index}>
              <div
                className={
                  message.role === "user"
                    ? "ml-auto w-fit max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-primary-foreground"
                    : "mr-auto w-fit max-w-[85%] rounded-2xl bg-muted px-4 py-3 text-foreground"
                }
              >
                {message.text}
              </div>

              {message.products && message.products.length > 0 && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {message.products.map((product) => (
                    <Card key={product.id} className="overflow-hidden bg-card text-card-foreground">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-40 w-full object-cover"
                      />
                      <CardContent className="space-y-2 p-4">
                        <Badge>{product.category}</Badge>
                        <h2 className="font-semibold">{product.title}</h2>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {product.description}
                        </p>
                        <p className="text-sm">
                          ⭐ {product.rating} · {product.totalSales} sales
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-bold">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          <Button
                            size="sm"
                            type="button"
                            onClick={() => router.push(`/products/${product.id}`)}
                          >
                            View Product
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">AI is thinking...</p>
              <Skeleton className="h-16 w-2/3" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Example: I need a portfolio template under $30"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              {loading ? "Sending..." : "Send"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}