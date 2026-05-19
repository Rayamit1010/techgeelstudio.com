"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { useCallback } from "react";

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

// ── Toolbar Button ──
function ToolbarButton({
  onClick,
  isActive = false,
  disabled = false,
  title,
  children,
}: {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={`tte-toolbar-btn${isActive ? " tte-toolbar-btn--active" : ""}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}

// ── Toolbar ──
function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter URL:", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  const addImage = useCallback(() => {
    if (!editor) return;
    const url = window.prompt("Enter image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="tte-toolbar">
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive("bold")}
        title="Bold"
      >
        B
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive("italic")}
        title="Italic"
      >
        <em>I</em>
      </ToolbarButton>

      <span className="tte-toolbar-sep" />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive("heading", { level: 2 })}
        title="Heading 2"
      >
        H2
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        isActive={editor.isActive("heading", { level: 3 })}
        title="Heading 3"
      >
        H3
      </ToolbarButton>

      <span className="tte-toolbar-sep" />

      <ToolbarButton
        onClick={setLink}
        isActive={editor.isActive("link")}
        title="Insert Link"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive("bulletList")}
        title="Bullet List"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
          <circle cx="3" cy="6" r="1" fill="currentColor" /><circle cx="3" cy="12" r="1" fill="currentColor" /><circle cx="3" cy="18" r="1" fill="currentColor" />
        </svg>
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive("orderedList")}
        title="Ordered List"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
          <text x="1" y="8" fontSize="7" fill="currentColor" stroke="none" fontFamily="monospace">1</text>
          <text x="1" y="14" fontSize="7" fill="currentColor" stroke="none" fontFamily="monospace">2</text>
          <text x="1" y="20" fontSize="7" fill="currentColor" stroke="none" fontFamily="monospace">3</text>
        </svg>
      </ToolbarButton>

      <span className="tte-toolbar-sep" />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive("blockquote")}
        title="Blockquote"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311C9.591 11.69 11 13.166 11 15c0 1.933-1.567 3.5-3.5 3.5-1.171 0-2.277-.566-2.917-1.679zM14.583 17.321C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311C19.591 11.69 21 13.166 21 15c0 1.933-1.567 3.5-3.5 3.5-1.171 0-2.277-.566-2.917-1.679z" />
        </svg>
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        isActive={editor.isActive("codeBlock")}
        title="Code Block"
      >
        &lt;/&gt;
      </ToolbarButton>

      <span className="tte-toolbar-sep" />

      <ToolbarButton onClick={addImage} title="Insert Image">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </ToolbarButton>

      <span className="tte-toolbar-sep" />

      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title="Undo"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1 4 1 10 7 10" />
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
        </svg>
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title="Redo"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.13-9.36L23 10" />
        </svg>
      </ToolbarButton>
    </div>
  );
}

// ── Main TipTap Editor Component ──
export default function TipTapEditor({ content, onChange, placeholder }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: { HTMLAttributes: { class: "tte-code-block" } },
        blockquote: { HTMLAttributes: { class: "tte-blockquote" } },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
          class: "tte-link",
        },
      }),
      Image.configure({
        HTMLAttributes: { class: "tte-image" },
      }),
      Placeholder.configure({
        placeholder: placeholder || "Start writing your content...",
      }),
    ],
    content,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class: "tte-prosemirror",
      },
    },
  });

  return (
    <div className="tte-wrap">
      <Toolbar editor={editor} />
      <div className="tte-editor-area">
        <EditorContent editor={editor} />
      </div>

      <style>{`
        /* ── TipTap Editor Wrapper ── */
        .tte-wrap {
          display: flex;
          flex-direction: column;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          overflow: hidden;
          background: #0D0D1F;
        }

        /* ── Toolbar (matches content-toolbar style from BlogEditor) ── */
        .tte-toolbar {
          display: flex;
          gap: 0.375rem;
          flex-wrap: wrap;
          align-items: center;
          padding: 0.5rem 0.625rem;
          background: var(--color-bg);
          border-bottom: 1px solid var(--color-border);
        }
        .tte-toolbar-btn {
          padding: 0.3rem 0.6rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all 0.15s;
          font-family: var(--font-mono);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 28px;
          height: 28px;
          line-height: 1;
        }
        .tte-toolbar-btn:hover:not(:disabled) {
          border-color: #0AFF9D;
          color: #0AFF9D;
        }
        .tte-toolbar-btn--active {
          background: rgba(10, 255, 157, 0.15);
          border-color: #0AFF9D;
          color: #0AFF9D;
        }
        .tte-toolbar-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .tte-toolbar-btn svg {
          display: block;
        }
        .tte-toolbar-sep {
          width: 1px;
          height: 18px;
          background: var(--color-border);
          margin: 0 0.125rem;
          flex-shrink: 0;
        }

        /* ── Editor area ── */
        .tte-editor-area {
          min-height: 420px;
          background: #0D0D1F;
          cursor: text;
        }
        .tte-editor-area .tiptap {
          min-height: 420px;
          padding: 1.25rem 1rem;
          outline: none;
          color: var(--color-text-primary);
          font-size: 0.9rem;
          line-height: 1.8;
        }

        /* ── Placeholder ── */
        .tte-editor-area .tiptap p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: var(--color-text-muted);
          opacity: 0.5;
          pointer-events: none;
          height: 0;
          font-style: italic;
        }

        /* ── ProseMirror Content Styles ── */

        /* Paragraphs */
        .tte-editor-area .tiptap p {
          margin-bottom: 0.75rem;
        }

        /* Headings */
        .tte-editor-area .tiptap h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--color-text-primary);
          margin: 2rem 0 0.75rem;
          padding-bottom: 0.4rem;
          border-bottom: 1px solid rgba(10, 255, 157, 0.15);
        }
        .tte-editor-area .tiptap h3 {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--color-text-primary);
          margin: 1.5rem 0 0.5rem;
        }

        /* Links */
        .tte-editor-area .tiptap a,
        .tte-editor-area .tiptap .tte-link {
          color: #7B2FFF;
          text-decoration: underline;
          text-decoration-color: rgba(123, 47, 255, 0.4);
          text-underline-offset: 2px;
          cursor: pointer;
          transition: color 0.15s;
        }
        .tte-editor-area .tiptap a:hover,
        .tte-editor-area .tiptap .tte-link:hover {
          color: #0AFF9D;
          text-decoration-color: rgba(10, 255, 157, 0.4);
        }

        /* Lists */
        .tte-editor-area .tiptap ul {
          list-style: disc;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .tte-editor-area .tiptap ol {
          list-style: decimal;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .tte-editor-area .tiptap li {
          margin-bottom: 0.3rem;
        }
        .tte-editor-area .tiptap li p {
          margin-bottom: 0.2rem;
        }

        /* Blockquote */
        .tte-editor-area .tiptap blockquote,
        .tte-editor-area .tiptap .tte-blockquote {
          border-left: 3px solid #0AFF9D;
          padding: 0.75rem 1.25rem;
          margin: 1.25rem 0;
          background: rgba(10, 255, 157, 0.05);
          border-radius: 0 var(--radius-md) var(--radius-md) 0;
          color: var(--color-text-secondary);
          font-style: italic;
        }

        /* Code (inline) */
        .tte-editor-area .tiptap code {
          background: rgba(123, 47, 255, 0.12);
          border: 1px solid rgba(123, 47, 255, 0.2);
          padding: 0.15em 0.4em;
          border-radius: 4px;
          font-family: var(--font-mono);
          font-size: 0.85em;
          color: #c8b6ff;
        }

        /* Code Block */
        .tte-editor-area .tiptap pre,
        .tte-editor-area .tiptap .tte-code-block {
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          overflow-x: auto;
          margin: 1.25rem 0;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          line-height: 1.7;
          color: #e0e0e0;
        }
        .tte-editor-area .tiptap pre code {
          background: none;
          border: none;
          padding: 0;
          border-radius: 0;
          font-size: inherit;
          color: inherit;
        }

        /* Images */
        .tte-editor-area .tiptap img,
        .tte-editor-area .tiptap .tte-image {
          max-width: 100%;
          height: auto;
          border-radius: var(--radius-md);
          margin: 1rem 0;
          border: 1px solid var(--color-border);
        }

        /* Horizontal Rule */
        .tte-editor-area .tiptap hr {
          border: none;
          border-top: 1px solid var(--color-border);
          margin: 2rem 0;
        }

        /* Strong / Bold */
        .tte-editor-area .tiptap strong {
          font-weight: 700;
          color: var(--color-text-primary);
        }

        /* Selection */
        .tte-editor-area .tiptap ::selection {
          background: rgba(123, 47, 255, 0.3);
        }

        /* Focus ring on wrapper */
        .tte-wrap:focus-within {
          border-color: #0AFF9D;
          box-shadow: 0 0 0 1px rgba(10, 255, 157, 0.15);
        }
      `}</style>
    </div>
  );
}
