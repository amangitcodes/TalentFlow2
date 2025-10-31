// src/components/common/Loader.jsx
import React from "react";

export default function Loader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex space-x-3">
        <div className="w-4 h-4 bg-blue-600 rounded-full animate-bounce"></div>
        <div className="w-4 h-4 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-4 h-4 bg-blue-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      </div>
    </div>
  );
}
