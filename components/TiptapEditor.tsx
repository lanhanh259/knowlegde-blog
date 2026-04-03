"use client";

import { useState, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link2, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type TiptapEditorProps = {
  value: string;
  onChange: (html: string) => void;
};

function ToolbarButton({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="sm"
      onClick={onClick}
      title={title}
      className={cn(
        "h-7 px-2 text-xs",
        active && "bg-accent text-accent-foreground",
      )}
    >
      {children}
    </Button>
  );
}

type UrlDialog = { open: boolean; mode: "link" | "image"; value: string; error: string };

export default function TiptapEditor({ value, onChange }: TiptapEditorProps) {
  const [urlDialog, setUrlDialog] = useState<UrlDialog>({
    open: false,
    mode: "link",
    value: "",
    error: "",
  });

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Image,
      Link.configure({ openOnClick: false }),
    ],
    immediatelyRender: false,
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "tiptap-content min-h-[240px] outline-none px-4 py-3 text-sm text-foreground",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, false);
    }
  }, [value, editor]);

  if (!editor) return null;

  const openDialog = (mode: "link" | "image") => {
    const current = mode === "link"
      ? (editor.getAttributes("link").href ?? "")
      : "";
    setUrlDialog({ open: true, mode, value: current, error: "" });
  };

  const confirmUrl = () => {
    const url = urlDialog.value.trim();
    if (url !== "" && !/^https?:\/\//i.test(url)) {
      setUrlDialog((d) => ({ ...d, error: "URL phải bắt đầu bằng https:// hoặc http://" }));
      return;
    }
    if (urlDialog.mode === "image") {
      if (url) editor.chain().focus().setImage({ src: url }).run();
    } else {
      if (url === "")
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
      else
        editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
    setUrlDialog((d) => ({ ...d, open: false, error: "" }));
  };

  return (
    <div className="overflow-hidden rounded-lg border border-input bg-background">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 border-b border-border p-1.5">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          title="Bold"
        >
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          title="Italic"
        >
          <em>I</em>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive("underline")}
          title="Underline"
        >
          <u>U</u>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive("strike")}
          title="Strikethrough"
        >
          <s>S</s>
        </ToolbarButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          active={editor.isActive("heading", { level: 1 })}
          title="H1"
        >
          H1
        </ToolbarButton>
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          active={editor.isActive("heading", { level: 2 })}
          title="H2"
        >
          H2
        </ToolbarButton>
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          active={editor.isActive("heading", { level: 3 })}
          title="H3"
        >
          H3
        </ToolbarButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          title="Bullet list"
        >
          • List
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          title="Numbered list"
        >
          1. List
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          title="Blockquote"
        >
          {'"'}
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={editor.isActive("codeBlock")}
          title="Code block"
        >
          {"</>"}
        </ToolbarButton>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <ToolbarButton
          onClick={() => openDialog("link")}
          active={editor.isActive("link")}
          title="Link"
        >
          <Link2 className="size-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => openDialog("image")} title="Image">
          <ImageIcon className="size-3.5" />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />

      <Dialog
        open={urlDialog.open}
        onOpenChange={(open) => setUrlDialog((d) => ({ ...d, open, error: "" }))}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {urlDialog.mode === "link" ? "Chèn link" : "Chèn ảnh"}
            </DialogTitle>
          </DialogHeader>
          <Input
            autoFocus
            placeholder={urlDialog.mode === "link" ? "https://..." : "URL ảnh..."}
            value={urlDialog.value}
            onChange={(e) =>
              setUrlDialog((d) => ({ ...d, value: e.target.value, error: "" }))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") confirmUrl();
              if (e.key === "Escape") setUrlDialog((d) => ({ ...d, open: false, error: "" }));
            }}
          />
          {urlDialog.error && (
            <p className="text-xs text-destructive mt-1">{urlDialog.error}</p>
          )}
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setUrlDialog((d) => ({ ...d, open: false, error: "" }))}
            >
              Hủy
            </Button>
            <Button onClick={confirmUrl}>Xác nhận</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
