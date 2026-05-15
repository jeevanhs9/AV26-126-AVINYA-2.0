import React from "react";

export default function StudentMessageBubble({ content }) {
  return (
    <div className="message-bubble flex justify-end">
      <div className="max-w-[min(100%,28rem)] rounded-2xl rounded-tr-md border border-white/10 bg-gradient-to-br from-aria to-[#9B8FFF] px-4 py-3 font-body text-sm leading-relaxed text-white shadow-lg shadow-aria/25 sm:px-5 sm:text-[15px]">
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
}
