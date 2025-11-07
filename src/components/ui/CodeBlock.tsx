"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Badge } from "./Badge";

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export const CodeBlock = ({
  code,
  language = "text",
  title,
  showLineNumbers = false,
  className = "",
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("コピーに失敗しました:", err);
    }
  };

  const lines = code.split("\n");

  return (
    <div
      className={`rounded-lg border bg-gray-50 dark:bg-gray-900 ${className}`}
    >
      {(title || language) && (
        <div className="flex items-center justify-between px-4 py-2 border-b">
          <div className="flex items-center space-x-2">
            {title && <span className="text-sm font-medium">{title}</span>}
            {language && language !== "text" && (
              <Badge variant="outline" className="text-xs">
                {language}
              </Badge>
            )}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCopy}
            className="h-8 px-2"
          >
            {copied ? "コピー済み" : "コピー"}
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <pre className="p-4 text-sm">
          <code className={`language-${language}`}>
            {showLineNumbers
              ? lines.map((line, index) => (
                  <div key={index} className="table-row">
                    <span className="table-cell pr-4 text-gray-500 select-none text-right">
                      {index + 1}
                    </span>
                    <span className="table-cell">{line || " "}</span>
                  </div>
                ))
              : code}
          </code>
        </pre>
      </div>
    </div>
  );
};
