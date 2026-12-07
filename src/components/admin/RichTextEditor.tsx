"use client";
import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { Bold, Italic, Underline, Strikethrough, Heading2, Heading3, List, ListOrdered, Quote, Link2, Unlink, Minus, Undo2, Redo2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  /** Name of the hidden input that carries the HTML (sanitized again on the server). */
  name: string;
  /** Optional hidden input name for the TipTap JSON document. */
  jsonName?: string;
  initialHtml?: string;
  label: string;
  id: string;
  error?: string;
  hint?: string;
};

function ToolbarButton({ onClick, active, label, children, disabled }: { onClick: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn("grid size-8 place-items-center rounded-lg text-ink-2 transition hover:bg-paper-2 hover:text-ink disabled:opacity-40", active && "bg-blue/10 text-blue-deep")}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const ic = "size-4";
  return (
    <div role="toolbar" aria-label="Текст форматлах" className="flex flex-wrap items-center gap-0.5 border-b border-line bg-paper/60 px-2 py-1.5">
      <ToolbarButton label="Тод" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Налуу" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Доогуур зураас" active={s.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}><Underline className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Дундуур зураас" active={s.strike} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough className={ic} aria-hidden /></ToolbarButton>
      <span className="mx-1 h-5 w-px bg-line" aria-hidden />
      <ToolbarButton label="Гарчиг 2" active={s.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Гарчиг 3" active={s.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Жагсаалт" active={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Дугаартай жагсаалт" active={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Ишлэл" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote className={ic} aria-hidden /></ToolbarButton>
      <ToolbarButton label="Хэвтээ зураас" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus className={ic} aria-hidden /></ToolbarButton>
      <span className="mx-1 h-5 w-px bg-line" aria-hidden />
      <ToolbarButton
        label="Холбоос нэмэх"
        active={s.link}
        onClick={() => {
          const prev = (editor.getAttributes("link").href as string | undefined) ?? "https://";
          const url = window.prompt("Холбоосын хаяг (https://…, mailto:, tel: эсвэл /хуудас)", prev);
          if (url === null) return;
          const v = url.trim();
          if (!v || v === "https://") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
          }
          if (!/^(https:\/\/|mailto:|tel:|\/)/i.test(v)) {
            window.alert("Зөвхөн https://, mailto:, tel: эсвэл / -ээр эхэлсэн холбоос оруулна.");
            return;
          }
          editor.chain().focus().extendMarkRange("link").setLink({ href: v }).run();
        }}
      >
        <Link2 className={ic} aria-hidden />
      </ToolbarButton>
      <ToolbarButton label="Холбоос арилгах" disabled={!s.link} onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}><Unlink className={ic} aria-hidden /></ToolbarButton>
      <span className="ml-auto flex">
        <ToolbarButton label="Буцаах" disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()}><Undo2 className={ic} aria-hidden /></ToolbarButton>
        <ToolbarButton label="Дахих" disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()}><Redo2 className={ic} aria-hidden /></ToolbarButton>
      </span>
    </div>
  );
}

/** TipTap rich-text editor that writes its HTML (and optional JSON) into hidden form inputs. */
export function RichTextEditor({ name, jsonName, initialHtml = "", label, id, error, hint }: Props) {
  const [html, setHtml] = useState(initialHtml);
  const [json, setJson] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: false }),
      Link.configure({ openOnClick: false, autolink: true, protocols: ["https", "mailto", "tel"], HTMLAttributes: { rel: "noopener noreferrer nofollow" } }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": `${id}-label`,
        class: "prose-council min-h-64 max-w-none px-4 py-3 outline-none",
      },
    },
    onUpdate: ({ editor: e }) => {
      setHtml(e.isEmpty ? "" : e.getHTML());
      if (jsonName) setJson(JSON.stringify(e.getJSON()));
    },
  });

  return (
    <div className="space-y-1.5">
      <p id={`${id}-label`} className="text-sm font-semibold text-ink">{label}</p>
      <div className={cn("overflow-hidden rounded-[0.875rem] border-[1.5px] bg-white focus-within:border-blue focus-within:shadow-[0_0_0_4px_rgb(21_72_156/0.14)]", error ? "border-red-ink" : "border-line")}>
        {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-line bg-paper/60" />}
        {editor ? <EditorContent editor={editor} /> : <div className="skeleton m-4 h-48" />}
      </div>
      <input type="hidden" name={name} value={html} />
      {jsonName && <input type="hidden" name={jsonName} value={json} />}
      {hint && !error && <p className="text-sm text-ink-3">{hint}</p>}
      {error && <p role="alert" className="text-sm font-medium text-red-ink">{error}</p>}
    </div>
  );
}
