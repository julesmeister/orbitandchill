/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";

interface InterpretationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  text: string;
  icon: string;
  iconColor: string;
}

interface ParsedSection {
  type: "header" | "paragraph";
  content: string;
}

const parseInterpretationText = (text: string): ParsedSection[] => {
  const sections: ParsedSection[] = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const isHeaderPattern =
      line.startsWith("PLANETARY STRENGTH") ||
      line.startsWith("LIFE AREA EXPRESSION") ||
      line.startsWith("SIGN EXPRESSION");
    if (isHeaderPattern) {
      sections.push({ type: "header", content: line });
    } else {
      sections.push({ type: "paragraph", content: line });
    }
  }
  return sections.length > 0 ? sections : [{ type: "paragraph", content: text }];
};

const formatWords = (value: string) =>
  value.replace(/([A-Z]+\s[A-Z]+)/g, (m) => m.split(" ").map((word) => word.charAt(0) + word.slice(1).toLowerCase()).join(" "));

const formatHeaderContent = (content: string) => {
  const match = content.match(/^(.+?)\s*\((.+)\)$/);
  if (match) {
    return { mainText: formatWords(match[1]), parenthesesText: match[2] as string | null };
  }
  return { mainText: formatWords(content), parenthesesText: null as string | null };
};

const InterpretationModal: React.FC<InterpretationModalProps> = ({ isOpen, onClose, title, subtitle, text, icon, iconColor }) => {
  if (!isOpen) return null;

  return (
    <Modal isOpen isDismissable size="lg"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader title={icon ? icon + " " + title : title} description={subtitle} />
      <ModalBody>
        <div className="space-y-4">
          {parseInterpretationText(text).map((section, index) => {
            if (section.type === "header") {
              const { mainText, parenthesesText } = formatHeaderContent(section.content);
              return (
                <div
                  key={index}
                  className="mt-6 flex flex-col gap-2 border-b border-separator-border pb-2 first:mt-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <h3 className="text-body-semibold text-text-primary">{mainText}</h3>
                  {parenthesesText && (
                    <span className="self-start rounded-full bg-background-secondary-default px-2 py-0.5 text-caption-1-medium text-text-primary sm:self-auto">
                      {parenthesesText}
                    </span>
                  )}
                </div>
              );
            }
            return (
              <p key={index} className="text-body-regular text-text-primary">
                {section.content}
              </p>
            );
          })}
        </div>
      </ModalBody>
    </Modal>
  );
};

export default InterpretationModal;
