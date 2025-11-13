// components/RichTextEditor.js
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import {
  FaBold,
  FaItalic,
  FaLink,
  FaListUl,
  FaListOl,
  FaRedo,
  FaUndo,
} from 'react-icons/fa';

import DOMPurify from 'dompurify';
import { DOMParser as ProseMirrorDOMParser } from 'prosemirror-model';

const RichTextEditor = ({ initialContent, onChange }) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
        bulletList: { HTMLAttributes: { class: 'list-disc pl-6' } },
        orderedList: { HTMLAttributes: { class: 'list-decimal pl-6' } },
      }),
      Link.configure({ openOnClick: false }),
      Image,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right'],
        defaultAlignment: 'left',
      }),
      Placeholder.configure({ placeholder: 'Write something amazing...' }),
    ],
    content: initialContent,
    onUpdate: ({ editor }) => {
      let html = editor.getHTML();
      
      // Remove empty paragraphs
      html = html.replace(/<p[^>]*>\s*<\/p>/g, '');
      
      // Remove spaces between HTML tags (this fixes the enter key space issue)
      html = html.replace(/>\s+</g, '><');
      
      // Remove leading/trailing spaces from text content
      html = html.replace(/<p[^>]*>(\s*)<\/p>/g, '');
      html = html.replace(/<p[^>]*>(\s+)([^<]+)(\s+)<\/p>/g, '<p>$2</p>');
      
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: 'prose max-w-none focus:outline-none min-h-[200px] p-4 dark:text-white',
      },

      handlePaste(view, event) {
        const clipboardData = event.clipboardData;
        if (!clipboardData) return false;

        const raw = clipboardData.getData('text/html') || clipboardData.getData('text/plain');
        if (!raw) return false;

        const sanitized = DOMPurify.sanitize(raw, {
          ALLOWED_TAGS: ['p', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'br', 'b'],
          ALLOWED_ATTR: ['href', 'target', 'rel'],
        });

        const parser = new DOMParser();
        const dom = parser.parseFromString(sanitized, 'text/html');
        const pmFragment = ProseMirrorDOMParser.fromSchema(view.state.schema).parse(dom.body);

        const { from, to } = view.state.selection;
        const tr = view.state.tr.replaceRangeWith(from, to, pmFragment);

        view.dispatch(tr.scrollIntoView());
        return true;
      },

      handleDOMEvents: {
        beforeinput(view, event) {
          const pos = view.state.selection.from;

          if (
            pos <= 1 &&
            event.inputType === 'insertText' &&
            event.data === ' '
          ) {
            event.preventDefault();
            return true;
          }

          return false;
        },

        keydown(view, event) {
          const pos = view.state.selection.from;

          if (
            event.key === 'Enter' &&
            pos <= 1
          ) {
            event.preventDefault();
            return true;
          }

          return false;
        }
      }
    }
  });

  const handleLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    let url = prompt('Enter the URL to link to:', previousUrl);

    if (url === null) return;

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    // Add http:// if missing
    if (!/^https?:\/\//i.test(url)) {
      url = 'http://' + url;
    }

    // Simplified approach
    if (editor.view.state.selection.empty) {
      // No text selected - insert link text
      editor.chain().focus().insertContent(`<a href="${url}">${url}</a>`).run();
    } else {
      // Text selected - wrap with link
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  if (!editor) return <div className="p-4 border rounded-lg">Loading editor...</div>;

  return (
    <div className="rich-text-editor border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600 items-center">
        {/* Undo / Redo */}
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${!editor.can().undo() ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          title="Undo"
        >
          <FaUndo />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${!editor.can().redo() ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          title="Redo"
        >
          <FaRedo />
        </button>

        <div className="h-6 border-l border-gray-300 dark:border-gray-600 mx-1"></div>

        {/* Text Formatting */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${editor.isActive('bold') ? 'bg-gray-300 dark:bg-gray-600' : ''
            }`}
          title="Bold"
        >
          <FaBold />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${editor.isActive('italic') ? 'bg-gray-300 dark:bg-gray-600' : ''
            }`}
          title="Italic"
        >
          <FaItalic />
        </button>
        <button
          type="button"
          onClick={handleLink}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${editor.isActive('link') ? 'bg-gray-300 dark:bg-gray-600' : ''
            }`}
          title="Link"
        >
          <FaLink />
        </button>
        <div className="h-6 border-l border-gray-300 dark:border-gray-600 mx-1"></div>

        {/* Lists */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${editor.isActive('bulletList') ? 'bg-gray-300 dark:bg-gray-600' : ''
            }`}
          title="Bullet List"
        >
          <FaListUl />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 ${editor.isActive('orderedList') ? 'bg-gray-300 dark:bg-gray-600' : ''
            }`}
          title="Numbered List"
        >
          <FaListOl />
        </button>

        <div className="h-6 border-l border-gray-300 dark:border-gray-600 mx-1"></div>
      </div>

      {/* Editor Content */}
      <div
        className="bg-bme_white p-4 min-h-[200px] cursor-text"
        onClick={() => editor.commands.focus()}
      >
        <EditorContent editor={editor} />
      </div>

      {/* Global styles */}
      <style jsx global>{`
        .ProseMirror ul {
          list-style-type: disc;
          padding-left: 1.5rem;
        }
        .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
        }
        .ProseMirror ul[data-type='taskList'] {
          list-style: none;
          padding: 0;
        }
        .ProseMirror ul[data-type='taskList'] li {
          display: flex;
          align-items: center;
        }
        .ProseMirror ul[data-type='taskList'] li label {
          flex: 0 0 auto;
          margin-right: 0.5rem;
        }
        .ProseMirror {
          min-height: 200px;
          white-space: normal;
          line-height: 1.6;
        }
        .ProseMirror:focus {
          outline: none;
        }
        .ProseMirror ul li,
        .ProseMirror ol li {
          display: list-item;
          margin: 0;
          padding: 0;
        }
        .ProseMirror ul li p,
        .ProseMirror ol li p {
          display: inline;
          margin: 0;
        }
        .ProseMirror p {
          margin: 0 0 0.5rem 0;
        }
        .ProseMirror p:last-child {
          margin-bottom: 0;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;