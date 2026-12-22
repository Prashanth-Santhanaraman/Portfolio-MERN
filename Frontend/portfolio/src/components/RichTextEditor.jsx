import React, { useRef, useMemo } from 'react';
import JoditEditor from 'jodit-react';

export default function RichTextEditor({ value, onChange, placeholder }) {
  const editor = useRef(null);

  const config = useMemo(() => ({
    readonly: false,
    placeholder: placeholder || 'Write something...',
    height: 400,
    statusbar: false,
    uploader: {
      insertImageAsBase64URI: true,
      imagesExtensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    },
    buttons: [
      'source', '|',
      'bold', 'italic', 'underline', 'strikethrough', 'brush', '|',
      'superscript', 'subscript', '|',
      'ul', 'ol', '|',
      'outdent', 'indent', '|',
      'font', 'fontsize', 'paragraph', '|',
      'image', 'video', 'table', 'link', '|',
      'align', 'undo', 'redo', '|',
      'hr', 'eraser', 'fullsize'
    ],
    extraButtons: [
      {
        name: 'highlightWord',
        tooltip: 'Highlight Word',
        icon: 'brush',
        exec: (editor) => {
          const sel = editor.s.html;
          if (!sel) return;
          const current = editor.s.current();
          const markEl = current?.nodeType === 1 ? current.closest('mark') : current?.parentElement?.closest('mark');
          if (markEl) {
            markEl.replaceWith(...markEl.childNodes);
          } else {
            editor.s.insertHTML(`<mark>${sel}</mark>`);
          }
        },
      },
      {
        name: 'highlightLine',
        tooltip: 'Highlight Line',
        icon: 'paragraph',
        exec: (editor) => {
          const current = editor.s.current();
          const el = current?.nodeType === 1 ? current : current?.parentElement;
          const block = el?.closest('p, li, div, h1, h2, h3, h4, blockquote');
          if (block && block !== editor.editor) {
            block.classList.toggle('highlight-line');
          }
        },
      },
    ],
  }), [placeholder]);

  return (
    <div className="bg-white text-black rounded-md overflow-hidden mb-12">
      <JoditEditor
        ref={editor}
        value={value || ''}
        config={config}
        tabIndex={1} 
        onBlur={newContent => onChange(newContent)}
        onChange={newContent => onChange(newContent)}
      />
    </div>
  );
}
