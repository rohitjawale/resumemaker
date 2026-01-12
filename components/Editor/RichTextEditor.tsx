
import React, { useRef, useEffect, useState } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder, className }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const execCommand = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
    handleInput();
  };

  return (
    <div className={`flex flex-col border border-slate-300 rounded-lg overflow-hidden bg-white shadow-sm transition-all ${className} ${isFocused ? 'ring-2 ring-blue-500/10 border-blue-500' : ''}`}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-200 bg-slate-50/30">
        <div className="flex items-center gap-0.5">
          <button onClick={() => execCommand('bold')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 font-bold w-8 h-8 flex items-center justify-center text-sm" title="Bold">B</button>
          <button onClick={() => execCommand('italic')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 italic w-8 h-8 flex items-center justify-center font-serif text-sm" title="Italic">I</button>
          <button onClick={() => execCommand('underline')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 underline w-8 h-8 flex items-center justify-center text-sm" title="Underline">U</button>
          <div className="w-px h-4 bg-slate-300 mx-1"></div>
          <button onClick={() => execCommand('insertUnorderedList')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 w-8 h-8 flex items-center justify-center" title="Bullet List">
             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <button onClick={() => execCommand('insertOrderedList')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 w-8 h-8 flex items-center justify-center" title="Numbered List">
             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h10M7 16h10M3 8h.01M3 12h.01M3 16h.01" /></svg>
          </button>
          <div className="w-px h-4 bg-slate-300 mx-1"></div>
          <button onClick={() => execCommand('removeFormat')} className="p-1.5 hover:bg-slate-200 rounded text-slate-700 w-8 h-8 flex items-center justify-center font-bold text-xs" title="Clear Formatting">
            Tx
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onPaste={handlePaste}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="wysiwyg-editor flex-1 p-4 text-sm text-slate-700 overflow-y-auto outline-none"
        data-placeholder={placeholder}
      />
    </div>
  );
};

export default RichTextEditor;
