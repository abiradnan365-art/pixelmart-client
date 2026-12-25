"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

type FaqEntry = {
  value: string
  question: string
  answer: string
}

export const faqEntries: readonly FaqEntry[] = [
  {
    value: "buying",
    question: "How do I buy a product on PixelMart?",
    answer:
      "Create a free account or log in as a Buyer, browse Explore Products, and open the listing you want. Select Buy Now to start checkout. Guests are sent to Login first, and payment is verified on the server before the order is marked as paid.",
  },
  {
    value: "download",
    question: "How do I download a product after purchase?",
    answer:
      "Once payment is confirmed, sign in and open Buyer Dashboard → Orders. Each paid order includes download access for the product you bought. Download access is tied to your account, so keep your login details private and do not share download links.",
  },
  {
    value: "selling",
    question: "How do I become a seller and list my work?",
    answer:
      "Register a Buyer account, log in, and open Become a Seller. Submit your shop name, description, and optional portfolio URL. An admin reviews the application; while it is pending or already approved you cannot submit a duplicate. Once approved, your role becomes Seller and you can add products from the Seller Dashboard.",
  },
  {
    value: "commission",
    question: "How much commission does PixelMart charge?",
    answer:
      "PixelMart keeps a flat 10% platform commission on each paid sale. Sellers receive the remaining 90% as net earnings. Your Seller Dashboard breaks down gross sales, the 10% commission, and your 90% net earnings from paid orders.",
  },
  {
    value: "approval",
    question: "Why is my product waiting for approval?",
    answer:
      "Every new product starts as pending so an admin can check its details before it appears publicly. Only approved products show up on the homepage, Explore Products, and product pages. If you edit an approved product, it returns to pending until it is approved again. You can follow each product's status under Seller Dashboard → My Products.",
  },
  {
    value: "refund",
    question: "Can I request a refund?",
    answer:
      "Digital products are delivered as soon as payment is confirmed, so sales are generally final. If something went wrong — such as a duplicate charge, a payment issue, or a product that is not as described — contact support@pixelmart.dev with your order details and we will review the request case by case. A refund request does not guarantee a refund.",
  },
  {
    value: "ai-finder",
    question: "What is AI Finder and how does it work?",
    answer:
      "AI Finder is a Gemini-powered shopping assistant at /ai-finder. Describe the type of product, category, or budget you have in mind, and it suggests matching approved listings from the PixelMart catalog. Suggestions are guidance rather than a guarantee, so check the listing details and complete any purchase through the normal checkout. Do not share sensitive personal or payment information in the chat.",
  },
  {
    value: "roles",
    question: "What account roles exist on PixelMart?",
    answer:
      "PixelMart has three roles: Buyer, Seller, and Admin. Every new account starts as a Buyer. A Buyer becomes a Seller after an admin approves a seller application, and Admins moderate users, seller applications, products, orders, payments, and reviews. Each role can only reach its own dashboard, on both the frontend and backend.",
  },
  {
    value: "guest-access",
    question: "Do I need an account to browse PixelMart?",
    answer:
      "No. Guests can browse the homepage, search and filter Explore Products, read approved product details and public reviews, and use AI Finder. You need an account to buy a product, keep a wishlist, leave a verified review, or apply to become a seller.",
  },
  {
    value: "reviews",
    question: "Who can leave a product review?",
    answer:
      "Only a Buyer who has a paid order for that product can leave a review, and each buyer can review a product once. Reviews include a 1–5 star rating and a comment. You can edit or delete your own review from Buyer Dashboard → Reviews, and admins can moderate reviews that break the rules.",
  },
  {
    value: "payments",
    question: "How are payments and order confirmations handled?",
    answer:
      "Checkout is initiated and verified on the backend. PixelMart creates the order and payment records only after the payment provider confirms the transaction. On success, the product's total sales increase, the seller's earnings are updated, and download access is granted. If a payment fails or is cancelled, no paid order or download access is created, and you can try checkout again.",
  },
]

export function FaqAccordion() {
  return (
    <Accordion defaultValue={["buying"]}>
      {faqEntries.map((entry) => (
        <AccordionItem key={entry.value} value={entry.value}>
          <AccordionTrigger>{entry.question}</AccordionTrigger>
          <AccordionContent>{entry.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
