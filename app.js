import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, GripVertical, Type, List, CheckSquare, Pencil, Highlighter, Eraser, Circle, Minus, Hand, RotateCcw, Square, Menu, Search, ChevronRight, ChevronDown, Bold, Italic, Code, Link, Quote, Image, Table, AlertCircle, Upload, MousePointer2, Layers, Copy } from 'lucide-react';

const NoteTakingApp = () => {
  const [pages, setPages] = useState([
    { 
      id: 'page1', 
      title: 'Getting Started', 
      emoji: '📝',
      icon: null,
      coverImage: null,
      coverPosition: 50,
      blocks: [
        { id: '1', type: 'heading', content: 'Welcome to NotionNotes Pro', level: 1 },
        { id: '2', type: 'paragraph', content: 'The most powerful note-taking experience.' },
        { id: '3', type: 'callout', content: 'Try typing "/" for commands, or use the toolbar for rich text formatting!', emoji: '💡', color: 'blue' }
      ]
    }
  ]);
  const [currentPageId, setCurrentPageId] = useState('page1');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const currentPage = pages.find(p => p.id === currentPageId);

  const addPage = () => {
    const newPage = {
      id: Date.now().toString(),
      title: 'Untitled',
      emoji: '📄',
      icon: null,
      coverImage: null,
      coverPosition: 50,
      blocks: [{ id: Date.now().toString(), type: 'paragraph', content: '' }]
    };
    setPages([...pages, newPage]);
    setCurrentPageId(newPage.id);
  };

  const updatePage = (pageId, updates) => {
    setPages(pages.map(p => p.id === pageId ? { ...p, ...updates } : p));
  };

  const deletePage = (pageId) => {
    if (pages.length === 1) return;
    const newPages = pages.filter(p => p.id !== pageId);
    setPages(newPages);
    if (currentPageId === pageId) {
      setCurrentPageId(newPages[0].id);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 border-r border-slate-200 bg-white overflow-hidden`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">NotionNotes Pro</h2>
            <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-slate-100 rounded">
              <Menu className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative mb-4">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={addPage}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg mb-2"
          >
            <Plus className="w-4 h-4" />
            New Page
          </button>

          <div className="space-y-1">
            {pages.map(page => (
              <div
                key={page.id}
                onClick={() => setCurrentPageId(page.id)}
                className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer ${
                  currentPageId === page.id ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100'
                }`}
              >
                <span>{page.emoji}</span>
                <span className="flex-1 text-sm truncate">{page.title}</span>
                {pages.length > 1 && (
                  <button
                    onClick={(e) => { e.stopPropagation(); deletePage(page.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-3 h-3 text-red-400" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed top-4 left-4 p-2 bg-white rounded-lg shadow-lg hover:bg-slate-50 z-10"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {currentPage && (
          <PageEditor
            page={currentPage}
            updatePage={(updates) => updatePage(currentPage.id, updates)}
          />
        )}
      </div>
    </div>
  );
};

const PageEditor = ({ page, updatePage }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [showCoverOptions, setShowCoverOptions] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const coverFileInputRef = useRef(null);
  const iconFileInputRef = useRef(null);

  const addBlock = (type, afterId = null) => {
    const newBlock = {
      id: Date.now().toString(),
      type: type,
      content: type === 'canvas' ? [] : type === 'table' ? { rows: 3, cols: 3, data: Array(3).fill(null).map(() => Array(3).fill('')) } : type === 'image' ? null : '',
      level: type === 'heading' ? 2 : undefined,
      checked: type === 'todo' ? false : undefined,
      emoji: type === 'callout' ? '💡' : undefined,
      color: type === 'callout' ? 'blue' : undefined,
      caption: type === 'image' ? '' : undefined,
      alignment: type === 'image' ? 'center' : undefined,
      size: type === 'image' ? 'large' : undefined,
      indent: 0
    };

    const blocks = [...page.blocks];
    if (afterId) {
      const index = blocks.findIndex(b => b.id === afterId);
      blocks.splice(index + 1, 0, newBlock);
    } else {
      blocks.push(newBlock);
    }
    updatePage({ blocks });
    setShowMenu(false);
  };

  const updateBlock = (id, updates) => {
    updatePage({
      blocks: page.blocks.map(block => 
        block.id === id ? { ...block, ...updates } : block
      )
    });
  };

  const deleteBlock = (id) => {
    updatePage({ blocks: page.blocks.filter(block => block.id !== id) });
  };

  const moveBlock = (fromIndex, toIndex) => {
    const blocks = [...page.blocks];
    const [movedBlock] = blocks.splice(fromIndex, 1);
    blocks.splice(toIndex, 0, movedBlock);
    updatePage({ blocks });
  };

  const duplicateBlock = (id) => {
    const block = page.blocks.find(b => b.id === id);
    const newBlock = { ...block, id: Date.now().toString() };
    const index = page.blocks.findIndex(b => b.id === id);
    const blocks = [...page.blocks];
    blocks.splice(index + 1, 0, newBlock);
    updatePage({ blocks });
  };

  const handleKeyDown = (e, blockId) => {
    const block = page.blocks.find(b => b.id === blockId);
    
    if (e.key === 'Enter' && !e.shiftKey && block.type !== 'canvas') {
      e.preventDefault();
      addBlock('paragraph', blockId);
    } else if (e.key === '/' && e.target.value === '') {
      e.preventDefault();
      const rect = e.target.getBoundingClientRect();
      setMenuPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
      setSelectedBlockId(blockId);
      setShowMenu(true);
    } else if (e.key === 'Backspace' && block.content === '' && page.blocks.length > 1) {
      e.preventDefault();
      deleteBlock(blockId);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const currentIndent = block.indent || 0;
      if (e.shiftKey) {
        updateBlock(blockId, { indent: Math.max(0, currentIndent - 1) });
      } else {
        updateBlock(blockId, { indent: Math.min(5, currentIndent + 1) });
      }
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      updatePage({ coverImage: event.target.result });
    };
    reader.readAsDataURL(file);
  };

  const handleCoverUrl = () => {
    const url = prompt('Enter image URL:');
    if (url && url.trim()) {
      updatePage({ coverImage: url.trim() });
    }
  };

  const handleIconUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      updatePage({ icon: { type: 'image', content: event.target.result } });
      setShowIconPicker(false);
    };
    reader.readAsDataURL(file);
  };

  const setEmojiIcon = (emoji) => {
    updatePage({ icon: { type: 'emoji', content: emoji } });
    setShowIconPicker(false);
  };

  return (
    <div className="max-w-4xl mx-auto pb-32">
      {/* Cover Image */}
      <div className="relative -mx-8 mb-16">
        {page.coverImage ? (
          <div 
            className="group relative h-64 bg-cover bg-center"
            style={{ 
              backgroundImage: `url(${page.coverImage})`,
              backgroundPosition: `center ${page.coverPosition}%`
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10"></div>
            
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button
                onClick={() => coverFileInputRef.current?.click()}
                className="px-3 py-2 bg-white/90 backdrop-blur-sm text-slate-700 rounded-lg hover:bg-white text-sm font-medium transition shadow-lg"
              >
                Change Cover
              </button>
              <button
                onClick={() => setShowCoverOptions(!showCoverOptions)}
                className="px-3 py-2 bg-white/90 backdrop-blur-sm text-slate-700 rounded-lg hover:bg-white text-sm font-medium transition shadow-lg"
              >
                Reposition
              </button>
              <button
                onClick={() => updatePage({ coverImage: null })}
                className="px-3 py-2 bg-white/90 backdrop-blur-sm text-red-600 rounded-lg hover:bg-white text-sm font-medium transition shadow-lg"
              >
                Remove
              </button>
            </div>

            {showCoverOptions && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-xl w-64">
                <label className="text-sm font-medium text-slate-700 mb-2 block">Vertical Position</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={page.coverPosition || 50}
                  onChange={(e) => updatePage({ coverPosition: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
            )}
          </div>
        ) : (
          <div className="h-32 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center group cursor-pointer hover:from-slate-200 hover:to-slate-300 transition">
            <button
              onClick={() => setShowCoverOptions(!showCoverOptions)}
              className="px-4 py-2 bg-white text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium transition shadow-md opacity-0 group-hover:opacity-100 flex items-center gap-2"
            >
              <Image className="w-4 h-4" />
              Add Cover
            </button>

            {showCoverOptions && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-2xl border border-slate-200 p-2 w-64 z-10">
                <button
                  onClick={() => { coverFileInputRef.current?.click(); setShowCoverOptions(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-100 rounded-lg transition flex items-center gap-3"
                >
                  <Upload className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="font-medium text-slate-800">Upload Image</div>
                    <div className="text-xs text-slate-500">From your computer</div>
                  </div>
                </button>
                <button
                  onClick={() => { handleCoverUrl(); setShowCoverOptions(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-100 rounded-lg transition flex items-center gap-3"
                >
                  <Link className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="font-medium text-slate-800">Embed Link</div>
                    <div className="text-xs text-slate-500">Paste an image URL</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        )}

        <input
          ref={coverFileInputRef}
          type="file"
          accept="image/*"
          onChange={handleCoverUpload}
          className="hidden"
        />
      </div>

      {/* Page Icon & Title */}
      <div className="px-8 mb-8">
        <div className="mb-4">
          {page.icon ? (
            <div className="group relative inline-block">
              {page.icon.type === 'emoji' ? (
                <div className="text-7xl cursor-pointer" onClick={() => setShowIconPicker(!showIconPicker)}>
                  {page.icon.content}
                </div>
              ) : (
                <img
                  src={page.icon.content}
                  alt="Page icon"
                  className="w-20 h-20 rounded-lg object-cover cursor-pointer"
                  onClick={() => setShowIconPicker(!showIconPicker)}
                />
              )}
              <button
                onClick={() => updatePage({ icon: null })}
                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="px-4 py-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition text-sm font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Icon
            </button>
          )}

          {showIconPicker && (
            <div className="absolute bg-white rounded-xl shadow-2xl border border-slate-200 p-4 w-80 z-20 mt-2">
              <div className="text-sm font-semibold text-slate-700 mb-3">Choose Icon</div>
              
              <div className="mb-4">
                <div className="text-xs text-slate-500 mb-2">Popular Emojis</div>
                <div className="grid grid-cols-8 gap-2">
                  {['📝', '📚', '💡', '🎨', '🚀', '⭐', '🔥', '💼', '🎯', '📊', '🌟', '🎓', '💻', '📱', '🌈', '🎉'].map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => setEmojiIcon(emoji)}
                      className="text-2xl hover:bg-slate-100 rounded p-1 transition"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <button
                  onClick={() => { iconFileInputRef.current?.click(); }}
                  className="w-full px-4 py-3 text-left hover:bg-slate-100 rounded-lg transition flex items-center gap-3"
                >
                  <Upload className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="font-medium text-slate-800">Upload Image</div>
                    <div className="text-xs text-slate-500">Use custom image as icon</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          <input
            ref={iconFileInputRef}
            type="file"
            accept="image/*"
            onChange={handleIconUpload}
            className="hidden"
          />
        </div>

        <input
          type="text"
          value={page.title}
          onChange={(e) => updatePage({ title: e.target.value })}
          className="text-4xl font-bold text-slate-800 bg-transparent border-none outline-none w-full mb-2"
          placeholder="Untitled"
        />
      </div>

      {/* Blocks */}
      <div className="space-y-1 px-8">
        {page.blocks.map((block, index) => (
          <BlockComponent
            key={block.id}
            block={block}
            index={index}
            updateBlock={updateBlock}
            deleteBlock={deleteBlock}
            duplicateBlock={duplicateBlock}
            moveBlock={moveBlock}
            handleKeyDown={handleKeyDown}
            addBlock={addBlock}
            totalBlocks={page.blocks.length}
          />
        ))}
      </div>

      <button
        onClick={() => addBlock('paragraph', page.blocks[page.blocks.length - 1]?.id)}
        className="mt-4 ml-8 flex items-center gap-2 text-slate-400 hover:text-slate-600 transition"
      >
        <Plus className="w-5 h-5" />
        <span>Click or type "/" for commands</span>
      </button>

      {showMenu && (
        <BlockMenu
          position={menuPosition}
          onSelect={(type) => addBlock(type, selectedBlockId)}
          onClose={() => setShowMenu(false)}
        />
      )}
    </div>
  );
};

const BlockComponent = ({ block, index, updateBlock, deleteBlock, duplicateBlock, moveBlock, handleKeyDown, addBlock }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [draggedOver, setDraggedOver] = useState(false);
  const [showBlockMenu, setShowBlockMenu] = useState(false);
  const [showTurnIntoMenu, setShowTurnIntoMenu] = useState(false);
  const dragRef = useRef(null);
  const menuRef = useRef(null);
  const blockRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowBlockMenu(false);
        setShowTurnIntoMenu(false);
      }
    };
    if (showBlockMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showBlockMenu]);

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggedOver(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
    moveBlock(fromIndex, index);
    setDraggedOver(false);
  };

  const handleGripClick = (e) => {
    e.stopPropagation();
    if (blockRef.current) {
      const textElements = blockRef.current.querySelectorAll('textarea, input[type="text"]');
      if (textElements.length > 0) {
        textElements[0].select();
      }
    }
    setShowBlockMenu(!showBlockMenu);
  };

  const turnIntoBlock = (newType) => {
    const updates = { type: newType };
    
    if (newType === 'heading') {
      updates.level = 2;
    } else if (newType === 'todo') {
      updates.checked = false;
    } else if (newType === 'callout') {
      updates.emoji = '💡';
      updates.color = 'blue';
    } else if (newType === 'canvas') {
      updates.content = [];
    } else if (newType === 'table') {
      updates.content = { rows: 3, cols: 3, data: Array(3).fill(null).map(() => Array(3).fill('')) };
    } else if (newType === 'image') {
      updates.content = null;
    } else if (newType === 'divider') {
      updates.content = '';
    }
    
    updateBlock(block.id, updates);
    setShowBlockMenu(false);
    setShowTurnIntoMenu(false);
  };

  const blockTypes = [
    { type: 'paragraph', icon: Type, label: 'Text' },
    { type: 'heading', icon: Type, label: 'Heading' },
    { type: 'bullet', icon: List, label: 'Bullet List' },
    { type: 'numbered', icon: List, label: 'Numbered List' },
    { type: 'todo', icon: CheckSquare, label: 'To-do' },
    { type: 'toggle', icon: ChevronRight, label: 'Toggle' },
    { type: 'quote', icon: Quote, label: 'Quote' },
    { type: 'callout', icon: AlertCircle, label: 'Callout' },
    { type: 'code', icon: Code, label: 'Code' },
    { type: 'divider', icon: Minus, label: 'Divider' },
    { type: 'image', icon: Image, label: 'Image' },
    { type: 'table', icon: Table, label: 'Table' },
    { type: 'canvas', icon: Pencil, label: 'Canvas' },
  ];

  const indentStyle = { marginLeft: `${(block.indent || 0) * 24}px` };

  return (
    <div
      ref={blockRef}
      className={`group relative transition-all ${draggedOver ? 'border-t-2 border-blue-500' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={handleDragOver}
      onDragLeave={() => setDraggedOver(false)}
      onDrop={handleDrop}
      style={indentStyle}
    >
      {isHovered && (
        <div className="absolute left-0 top-0 -ml-14 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition z-10">
          <button
            onClick={() => addBlock('paragraph', block.id)}
            className="p-1.5 hover:bg-blue-100 rounded transition"
            title="Add block below"
          >
            <Plus className="w-4 h-4 text-slate-500 hover:text-blue-600" />
          </button>
          <div className="relative" ref={menuRef}>
            <div
              ref={dragRef}
              draggable
              onDragStart={handleDragStart}
              onClick={handleGripClick}
              className="p-1.5 hover:bg-slate-200 rounded cursor-grab active:cursor-grabbing transition"
              title="Click for options, drag to reorder"
            >
              <GripVertical className="w-4 h-4 text-slate-400" />
            </div>
            
            {showBlockMenu && (
              <div className="absolute left-0 top-8 bg-white rounded-lg shadow-2xl border border-slate-200 py-1 w-64 z-30">
                <button
                  onClick={() => setShowTurnIntoMenu(!showTurnIntoMenu)}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 flex items-center justify-between text-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <Type className="w-4 h-4" />
                    Turn into
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
                
                {showTurnIntoMenu && (
                  <div className="absolute left-full top-0 ml-1 bg-white rounded-lg shadow-2xl border border-slate-200 py-1 w-56 max-h-96 overflow-y-auto">
                    {blockTypes.map(({ type, icon: Icon, label }) => (
                      <button
                        key={type}
                        onClick={() => turnIntoBlock(type)}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-100 flex items-center gap-3 ${
                          block.type === type ? 'bg-blue-50 text-blue-600' : 'text-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                
                <div className="border-t border-slate-200 my-1"></div>
                
                <button
                  onClick={() => { duplicateBlock(block.id); setShowBlockMenu(false); }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-slate-100 flex items-center gap-3 text-slate-700"
                >
                  <Copy className="w-4 h-4" />
                  Duplicate
                </button>
                
                <div className="border-t border-slate-200 my-1"></div>
                
                <button
                  onClick={() => { deleteBlock(block.id); setShowBlockMenu(false); }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-3"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="relative bg-white rounded-lg hover:bg-slate-50 transition-colors">
        {block.type === 'heading' && <HeadingBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'paragraph' && <ParagraphBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'bullet' && <BulletBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'numbered' && <NumberedBlock block={block} index={index} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'todo' && <TodoBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'toggle' && <ToggleBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'quote' && <QuoteBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'callout' && <CalloutBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'code' && <CodeBlock block={block} updateBlock={updateBlock} handleKeyDown={handleKeyDown} />}
        {block.type === 'divider' && <DividerBlock />}
        {block.type === 'image' && <ImageBlock block={block} updateBlock={updateBlock} />}
        {block.type === 'table' && <TableBlock block={block} updateBlock={updateBlock} />}
        {block.type === 'canvas' && <CanvasBlock block={block} updateBlock={updateBlock} />}
      </div>
    </div>
  );
};

const RichTextEditor = ({ value, onChange, onKeyDown, placeholder, className = '' }) => {
  const [selection, setSelection] = useState(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const editorRef = useRef(null);

  const applyFormat = (format) => {
    const textarea = editorRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    let formattedText = '';
    switch(format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'code':
        formattedText = `\`${selectedText}\``;
        break;
      case 'link':
        formattedText = `[${selectedText}](url)`;
        break;
    }
    
    const newValue = value.substring(0, start) + formattedText + value.substring(end);
    onChange(newValue);
  };

  return (
    <div className="relative">
      {showToolbar && (
        <div className="absolute -top-12 left-0 flex gap-1 bg-slate-800 text-white rounded-lg p-1 shadow-lg z-10">
          <button onClick={() => applyFormat('bold')} className="p-2 hover:bg-slate-700 rounded" title="Bold">
            <Bold className="w-4 h-4" />
          </button>
          <button onClick={() => applyFormat('italic')} className="p-2 hover:bg-slate-700 rounded" title="Italic">
            <Italic className="w-4 h-4" />
          </button>
          <button onClick={() => applyFormat('code')} className="p-2 hover:bg-slate-700 rounded" title="Code">
            <Code className="w-4 h-4" />
          </button>
          <button onClick={() => applyFormat('link')} className="p-2 hover:bg-slate-700 rounded" title="Link">
            <Link className="w-4 h-4" />
          </button>
        </div>
      )}
      <textarea
        ref={editorRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onSelect={() => {
          const start = editorRef.current.selectionStart;
          const end = editorRef.current.selectionEnd;
          setShowToolbar(start !== end);
        }}
        onBlur={() => setTimeout(() => setShowToolbar(false), 200)}
        className={`w-full bg-transparent border-none outline-none resize-none ${className}`}
        placeholder={placeholder}
        rows={1}
        onInput={(e) => {
          e.target.style.height = 'auto';
          e.target.style.height = e.target.scrollHeight + 'px';
        }}
      />
    </div>
  );
};

const HeadingBlock = ({ block, updateBlock, handleKeyDown }) => {
  const sizeClasses = { 1: 'text-3xl', 2: 'text-2xl', 3: 'text-xl' };
  return (
    <RichTextEditor
      value={block.content}
      onChange={(content) => updateBlock(block.id, { content })}
      onKeyDown={(e) => handleKeyDown(e, block.id)}
      placeholder="Heading"
      className={`font-bold text-slate-800 p-2 ${sizeClasses[block.level]}`}
    />
  );
};

const ParagraphBlock = ({ block, updateBlock, handleKeyDown }) => (
  <RichTextEditor
    value={block.content}
    onChange={(content) => updateBlock(block.id, { content })}
    onKeyDown={(e) => handleKeyDown(e, block.id)}
    placeholder="Type '/' for commands"
    className="text-slate-700 p-2"
  />
);

const BulletBlock = ({ block, updateBlock, handleKeyDown }) => (
  <div className="flex gap-3 p-2">
    <span className="text-slate-400 mt-1">•</span>
    <RichTextEditor
      value={block.content}
      onChange={(content) => updateBlock(block.id, { content })}
      onKeyDown={(e) => handleKeyDown(e, block.id)}
      placeholder="List item"
      className="flex-1 text-slate-700"
    />
  </div>
);

const NumberedBlock = ({ block, index, updateBlock, handleKeyDown }) => (
  <div className="flex gap-3 p-2">
    <span className="text-slate-400 mt-1">{index + 1}.</span>
    <RichTextEditor
      value={block.content}
      onChange={(content) => updateBlock(block.id, { content })}
      onKeyDown={(e) => handleKeyDown(e, block.id)}
      placeholder="List item"
      className="flex-1 text-slate-700"
    />
  </div>
);

const TodoBlock = ({ block, updateBlock, handleKeyDown }) => (
  <div className="flex gap-3 p-2">
    <input
      type="checkbox"
      checked={block.checked || false}
      onChange={(e) => updateBlock(block.id, { checked: e.target.checked })}
      className="mt-1.5 w-5 h-5 text-blue-600 rounded border-slate-300"
    />
    <RichTextEditor
      value={block.content}
      onChange={(content) => updateBlock(block.id, { content })}
      onKeyDown={(e) => handleKeyDown(e, block.id)}
      placeholder="To-do"
      className={`flex-1 ${block.checked ? 'line-through text-slate-400' : 'text-slate-700'}`}
    />
  </div>
);

const ToggleBlock = ({ block, updateBlock, handleKeyDown }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="p-2">
      <div className="flex gap-2 items-center">
        <button onClick={() => setIsOpen(!isOpen)} className="p-1 hover:bg-slate-200 rounded">
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <RichTextEditor
          value={block.content}
          onChange={(content) => updateBlock(block.id, { content })}
          onKeyDown={(e) => handleKeyDown(e, block.id)}
          placeholder="Toggle heading"
          className="flex-1 text-slate-700 font-medium"
        />
      </div>
      {isOpen && (
        <div className="ml-8 mt-2 p-3 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-500">Toggle content goes here...</p>
        </div>
      )}
    </div>
  );
};

const QuoteBlock = ({ block, updateBlock, handleKeyDown }) => (
  <div className="border-l-4 border-slate-300 pl-4 py-2">
    <RichTextEditor
      value={block.content}
      onChange={(content) => updateBlock(block.id, { content })}
      onKeyDown={(e) => handleKeyDown(e, block.id)}
      placeholder="Quote"
      className="text-slate-600 italic"
    />
  </div>
);

const CalloutBlock = ({ block, updateBlock, handleKeyDown }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    red: 'bg-red-50 border-red-200',
    green: 'bg-green-50 border-green-200'
  };

  return (
    <div className={`border-2 ${colorClasses[block.color || 'blue']} rounded-lg p-4`}>
      <div className="flex gap-3">
        <input
          type="text"
          value={block.emoji || '💡'}
          onChange={(e) => updateBlock(block.id, { emoji: e.target.value })}
          className="w-8 text-xl bg-transparent border-none outline-none"
          maxLength={2}
        />
        <RichTextEditor
          value={block.content}
          onChange={(content) => updateBlock(block.id, { content })}
          onKeyDown={(e) => handleKeyDown(e, block.id)}
          placeholder="Callout content"
          className="flex-1 text-slate-700"
        />
      </div>
    </div>
  );
};

const CodeBlock = ({ block, updateBlock, handleKeyDown }) => (
  <div className="bg-slate-900 rounded-lg p-4 font-mono">
    <textarea
      value={block.content}
      onChange={(e) => updateBlock(block.id, { content: e.target.value })}
      className="w-full bg-transparent text-green-400 border-none outline-none resize-none font-mono text-sm"
      placeholder="// Code here..."
      rows={3}
      onInput={(e) => {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
      }}
    />
  </div>
);

const DividerBlock = () => (
  <div className="py-4">
    <hr className="border-slate-300" />
  </div>
);

const ImageBlock = ({ block, updateBlock }) => {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [caption, setCaption] = useState(block.caption || '');
  const [alignment, setAlignment] = useState(block.alignment || 'center');
  const [size, setSize] = useState(block.size || 'large');
  const fileInputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      updateBlock(block.id, { 
        content: event.target.result,
        fileName: file.name,
        fileType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      updateBlock(block.id, { content: urlInput.trim() });
      setUrlInput('');
      setShowUrlInput(false);
    }
  };

  const handleCaptionChange = (value) => {
    setCaption(value);
    updateBlock(block.id, { caption: value });
  };

  const handleAlignmentChange = (newAlignment) => {
    setAlignment(newAlignment);
    updateBlock(block.id, { alignment: newAlignment });
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    updateBlock(block.id, { size: newSize });
  };

  const sizeClasses = {
    small: 'max-w-xs',
    medium: 'max-w-md',
    large: 'max-w-2xl',
    full: 'w-full'
  };

  const alignmentClasses = {
    left: 'mr-auto',
    center: 'mx-auto',
    right: 'ml-auto'
  };

  if (!block.content) {
    return (
      <div className="border-2 border-dashed border-slate-300 rounded-lg p-8">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-slate-100 rounded-full">
            <Image className="w-8 h-8 text-slate-400" />
          </div>
          <div className="text-center">
            <h3 className="font-medium text-slate-700 mb-1">Add an image</h3>
            <p className="text-sm text-slate-500 mb-4">Upload from your computer or embed from the web</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Image
            </button>
            <button
              onClick={() => setShowUrlInput(true)}
              className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition flex items-center gap-2"
            >
              <Link className="w-4 h-4" />
              Embed Link
            </button>
          </div>
          {showUrlInput && (
            <div className="w-full max-w-md flex gap-2 mt-2">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                placeholder="Paste image URL..."
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                autoFocus
              />
              <button
                onClick={handleUrlSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
              >
                Embed
              </button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="py-2">
      <div className={`${alignmentClasses[alignment]} ${sizeClasses[size]}`}>
        <div className="group relative">
          <img
            src={block.content}
            alt={caption || 'Embedded image'}
            className="w-full rounded-lg shadow-md"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f1f5f9" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="%2394a3b8" font-size="16"%3EImage failed to load%3C/text%3E%3C/svg%3E';
            }}
          />
          
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
            <div className="bg-white rounded-lg shadow-lg p-1 flex gap-1">
              <button
                onClick={() => handleAlignmentChange('left')}
                className={`p-2 rounded ${alignment === 'left' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Align left"
              >
                <div className="w-4 h-4 border-l-2 border-slate-600"></div>
              </button>
              <button
                onClick={() => handleAlignmentChange('center')}
                className={`p-2 rounded ${alignment === 'center' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Align center"
              >
                <div className="w-4 h-4 border-x-2 border-slate-600"></div>
              </button>
              <button
                onClick={() => handleAlignmentChange('right')}
                className={`p-2 rounded ${alignment === 'right' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Align right"
              >
                <div className="w-4 h-4 border-r-2 border-slate-600"></div>
              </button>
            </div>
            
            <div className="bg-white rounded-lg shadow-lg p-1 flex gap-1">
              <button
                onClick={() => handleSizeChange('small')}
                className={`px-2 py-1 rounded text-xs ${size === 'small' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Small"
              >
                S
              </button>
              <button
                onClick={() => handleSizeChange('medium')}
                className={`px-2 py-1 rounded text-xs ${size === 'medium' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Medium"
              >
                M
              </button>
              <button
                onClick={() => handleSizeChange('large')}
                className={`px-2 py-1 rounded text-xs ${size === 'large' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Large"
              >
                L
              </button>
              <button
                onClick={() => handleSizeChange('full')}
                className={`px-2 py-1 rounded text-xs ${size === 'full' ? 'bg-blue-100' : 'hover:bg-slate-100'}`}
                title="Full width"
              >
                Full
              </button>
            </div>

            <button
              onClick={() => {
                updateBlock(block.id, { content: null });
              }}
              className="bg-white rounded-lg shadow-lg p-2 hover:bg-red-50"
              title="Remove image"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
        </div>
        
        <input
          type="text"
          value={caption}
          onChange={(e) => handleCaptionChange(e.target.value)}
          placeholder="Add a caption..."
          className="w-full mt-2 px-2 py-1 text-sm text-center text-slate-500 bg-transparent border-none outline-none focus:text-slate-700"
        />
      </div>
    </div>
  );
};

const TableBlock = ({ block, updateBlock }) => {
  const updateCell = (rowIndex, colIndex, value) => {
    const newData = [...block.content.data];
    newData[rowIndex][colIndex] = value;
    updateBlock(block.id, { content: { ...block.content, data: newData } });
  };

  return (
    <div className="overflow-x-auto p-2">
      <table className="w-full border-collapse border border-slate-300">
        <tbody>
          {block.content.data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => (
                <td key={colIndex} className="border border-slate-300 p-2">
                  <input
                    type="text"
                    value={cell}
                    onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-sm"
                    placeholder={rowIndex === 0 ? 'Header' : 'Cell'}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const CanvasBlock = ({ block, updateBlock }) => {
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(2);
  const [penType, setPenType] = useState('ballpoint');
  const [template, setTemplate] = useState(block.template || 'blank');
  const [lineSpacing, setLineSpacing] = useState(block.lineSpacing || 30);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showPenMenu, setShowPenMenu] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(block.audioUrl || null);
  const [startPoint, setStartPoint] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const imageInputRef = useRef(null);

  useEffect(() => {
    redrawCanvas();
    drawTemplate();
  }, [block.content, template, lineSpacing]);

  const drawTemplate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    
    if (template === 'lined') {
      for (let y = lineSpacing; y < canvas.height; y += lineSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    } else if (template === 'grid') {
      for (let y = lineSpacing; y < canvas.height; y += lineSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      for (let x = lineSpacing; x < canvas.width; x += lineSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
    } else if (template === 'dotted') {
      for (let y = lineSpacing; y < canvas.height; y += lineSpacing) {
        for (let x = lineSpacing; x < canvas.width; x += lineSpacing) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#cbd5e1';
          ctx.fill();
        }
      }
    } else if (template === 'cornell') {
      // Cornell notes template
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(200, 0);
      ctx.lineTo(200, canvas.height - 150);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 150);
      ctx.lineTo(canvas.width, canvas.height - 150);
      ctx.stroke();
      
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (let y = lineSpacing; y < canvas.height - 150; y += lineSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }
  };

  const redrawCanvas = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    if (block.content && block.content.length > 0) {
      block.content.forEach(item => {
        if (item.type === 'path') {
          const penStyles = {
            ballpoint: { width: item.size, alpha: 1 },
            fountain: { width: item.size * 1.5, alpha: 0.8 },
            marker: { width: item.size * 2, alpha: 0.7 },
            pencil: { width: item.size, alpha: 0.6 }
          };
          
          const style = penStyles[item.penType || 'ballpoint'];
          ctx.strokeStyle = item.color;
          ctx.lineWidth = style.width;
          ctx.globalAlpha = item.tool === 'highlighter' ? 0.3 : style.alpha;
          
          ctx.beginPath();
          item.points.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
        } else if (item.type === 'shape') {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = item.size;
          ctx.globalAlpha = 1;
          
          if (item.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
            ctx.stroke();
          } else if (item.shape === 'rectangle') {
            ctx.strokeRect(item.x, item.y, item.width, item.height);
          } else if (item.shape === 'line') {
            ctx.beginPath();
            ctx.moveTo(item.x1, item.y1);
            ctx.lineTo(item.x2, item.y2);
            ctx.stroke();
          } else if (item.shape === 'triangle') {
            ctx.beginPath();
            ctx.moveTo(item.x1, item.y1);
            ctx.lineTo(item.x2, item.y2);
            ctx.lineTo(item.x3, item.y3);
            ctx.closePath();
            ctx.stroke();
          }
        } else if (item.type === 'image') {
          const img = new Image();
          img.src = item.src;
          img.onload = () => {
            ctx.globalAlpha = 1;
            ctx.drawImage(img, item.x, item.y, item.width, item.height);
          };
        } else if (item.type === 'text') {
          ctx.globalAlpha = 1;
          ctx.fillStyle = item.color;
          ctx.font = `${item.size}px Arial`;
          ctx.fillText(item.content, item.x, item.y);
        }
      });
    }
    
    ctx.globalAlpha = 1;
  };

  const getMousePos = (e) => {
    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const recognizeShape = (points) => {
    if (points.length < 10) return null;
    
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    const distance = Math.sqrt(
      Math.pow(lastPoint.x - firstPoint.x, 2) + 
      Math.pow(lastPoint.y - firstPoint.y, 2)
    );
    
    // Check if it's a closed shape
    const isClosed = distance < 30;
    
    if (isClosed) {
      // Calculate bounding box
      const xs = points.map(p => p.x);
      const ys = points.map(p => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const width = maxX - minX;
      const height = maxY - minY;
      const aspectRatio = width / height;
      
      // Check for circle
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const avgRadius = (width + height) / 4;
      
      let totalDeviation = 0;
      points.forEach(point => {
        const dist = Math.sqrt(
          Math.pow(point.x - centerX, 2) + 
          Math.pow(point.y - centerY, 2)
        );
        totalDeviation += Math.abs(dist - avgRadius);
      });
      const avgDeviation = totalDeviation / points.length;
      
      if (avgDeviation < avgRadius * 0.2) {
        return {
          type: 'shape',
          shape: 'circle',
          x: centerX,
          y: centerY,
          radius: avgRadius,
          color: color,
          size: size
        };
      }
      
      // Check for rectangle/square
      if (aspectRatio > 0.7 && aspectRatio < 1.3) {
        // Likely a square
        const side = (width + height) / 2;
        return {
          type: 'shape',
          shape: 'rectangle',
          x: centerX - side / 2,
          y: centerY - side / 2,
          width: side,
          height: side,
          color: color,
          size: size
        };
      } else {
        // Rectangle
        return {
          type: 'shape',
          shape: 'rectangle',
          x: minX,
          y: minY,
          width: width,
          height: height,
          color: color,
          size: size
        };
      }
    }
    
    // Check for straight line
    const totalLength = points.reduce((sum, point, i) => {
      if (i === 0) return 0;
      const prev = points[i - 1];
      return sum + Math.sqrt(
        Math.pow(point.x - prev.x, 2) + 
        Math.pow(point.y - prev.y, 2)
      );
    }, 0);
    
    if (distance > totalLength * 0.85) {
      return {
        type: 'shape',
        shape: 'line',
        x1: firstPoint.x,
        y1: firstPoint.y,
        x2: lastPoint.x,
        y2: lastPoint.y,
        color: color,
        size: size
      };
    }
    
    return null;
  };

  const startDrawing = (e) => {
    const pos = getMousePos(e);
    setIsDrawing(true);
    setStartPoint(pos);

    if (['pen', 'highlighter', 'eraser', 'pencil'].includes(tool)) {
      const newStroke = {
        type: 'path',
        tool,
        penType,
        color: tool === 'eraser' ? '#ffffff' : color,
        size: tool === 'eraser' ? 20 : size,
        points: [pos]
      };
      updateBlock(block.id, { content: [...(block.content || []), newStroke] });
    }
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);

    if (['pen', 'highlighter', 'eraser', 'pencil'].includes(tool)) {
      const canvas = overlayCanvasRef.current;
      const ctx = canvas.getContext('2d');
      const currentStroke = block.content[block.content.length - 1];
      const lastPoint = currentStroke.points[currentStroke.points.length - 1];

      const penStyles = {
        ballpoint: { width: size, alpha: 1 },
        fountain: { width: size * 1.5, alpha: 0.8 },
        marker: { width: size * 2, alpha: 0.7 },
        pencil: { width: size, alpha: 0.6 }
      };
      
      const style = penStyles[penType];
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = tool === 'eraser' ? 20 : style.width;
      ctx.globalAlpha = tool === 'highlighter' ? 0.3 : style.alpha;

      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      currentStroke.points.push(pos);
      updateBlock(block.id, { content: [...block.content] });
    }
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    
    if (['pen', 'pencil'].includes(tool)) {
      const currentStroke = block.content[block.content.length - 1];
      const recognizedShape = recognizeShape(currentStroke.points);
      
      if (recognizedShape) {
        // Replace the drawn path with recognized shape
        const newContent = [...block.content];
        newContent[newContent.length - 1] = recognizedShape;
        updateBlock(block.id, { content: newContent });
        redrawCanvas();
      }
    }
    
    setIsDrawing(false);
    setStartPoint(null);
  };

  const clearCanvas = () => {
    const canvas = overlayCanvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateBlock(block.id, { content: [] });
  };

  const changeTemplate = (newTemplate) => {
    updateBlock(block.id, { template: newTemplate });
    setTemplate(newTemplate);
    setShowTemplates(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const maxWidth = 300;
        const scale = maxWidth / img.width;
        const newImage = {
          type: 'image',
          src: event.target.result,
          x: 100,
          y: 100,
          width: img.width * scale,
          height: img.height * scale
        };
        updateBlock(block.id, { content: [...(block.content || []), newImage] });
      };
    };
    reader.readAsDataURL(file);
    setShowImageUpload(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        updateBlock(block.id, { audioUrl: url });
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert('Could not access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const templates = [
    { id: 'blank', name: 'Blank', icon: '⬜' },
    { id: 'lined', name: 'Lined', icon: '📝' },
    { id: 'grid', name: 'Grid', icon: '⊞' },
    { id: 'dotted', name: 'Dotted', icon: '⋯' },
    { id: 'cornell', name: 'Cornell', icon: '📋' },
  ];

  const penTypes = [
    { id: 'ballpoint', name: 'Ballpoint', icon: '🖊️' },
    { id: 'fountain', name: 'Fountain', icon: '🖋️' },
    { id: 'marker', name: 'Marker', icon: '🖍️' },
    { id: 'pencil', name: 'Pencil', icon: '✏️' },
  ];

  const tools = [
    { name: 'pen', icon: Pencil, color: 'blue', label: 'Pen' },
    { name: 'highlighter', icon: Minus, color: 'yellow', label: 'Highlighter' },
    { name: 'eraser', icon: Eraser, color: 'red', label: 'Eraser' },
  ];

  const quickColors = ['#000000', '#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ec4899', '#64748b'];

  return (
    <div className="border-2 border-slate-200 rounded-xl p-4 bg-gradient-to-br from-white to-slate-50">
      {/* Toolbar */}
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        {/* Drawing Tools */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
          {tools.map(({ name, icon: Icon, color: btnColor, label }) => (
            <button
              key={name}
              onClick={() => setTool(name)}
              className={`p-2 rounded transition-all ${
                tool === name 
                  ? `bg-${btnColor}-500 text-white shadow-md` 
                  : 'hover:bg-slate-100'
              }`}
              title={label}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>

        {/* Pen Type Selector */}
        <div className="relative">
          <button
            onClick={() => setShowPenMenu(!showPenMenu)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
          >
            <span className="text-lg">{penTypes.find(p => p.id === penType)?.icon}</span>
            <span className="text-sm font-medium">{penTypes.find(p => p.id === penType)?.name}</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          
          {showPenMenu && (
            <div className="absolute top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl p-1 w-40 z-20">
              {penTypes.map(pen => (
                <button
                  key={pen.id}
                  onClick={() => { setPenType(pen.id); setShowPenMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100 ${
                    penType === pen.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <span className="text-lg">{pen.icon}</span>
                  <span className="text-sm">{pen.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Colors */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
          {quickColors.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded transition ${color === c ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer"
            title="Custom color"
          />
        </div>

        {/* Size Control */}
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
          <input
            type="range"
            min="1"
            max="30"
            value={size}
            onChange={(e) => setSize(parseInt(e.target.value))}
            className="w-20"
          />
          <span className="text-sm font-medium text-slate-600 w-8">{size}px</span>
        </div>

        <div className="h-8 w-px bg-slate-300"></div>

        {/* Template Selector */}
        <div className="relative">
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
            title="Paper Template"
          >
            <span className="text-lg">{templates.find(t => t.id === template)?.icon}</span>
            <span className="text-sm font-medium">{templates.find(t => t.id === template)?.name}</span>
          </button>
          
          {showTemplates && (
            <div className="absolute top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl p-2 w-48 z-20">
              {templates.map(t => (
                <button
                  key={t.id}
                  onClick={() => changeTemplate(t.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-100 ${
                    template === t.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <span className="text-lg">{t.icon}</span>
                  <span className="text-sm">{t.name}</span>
                </button>
              ))}
              
              {template !== 'blank' && (
                <div className="border-t border-slate-200 mt-2 pt-2">
                  <label className="text-xs text-slate-500 px-3 mb-1 block">Line Spacing</label>
                  <input
                    type="range"
                    min="15"
                    max="60"
                    value={lineSpacing}
                    onChange={(e) => {
                      setLineSpacing(parseInt(e.target.value));
                      updateBlock(block.id, { lineSpacing: parseInt(e.target.value) });
                    }}
                    className="w-full px-3"
                  />
                  <div className="text-xs text-slate-600 text-center">{lineSpacing}px</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-300"></div>

        {/* Image Upload */}
        <button
          onClick={() => imageInputRef.current?.click()}
          className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
          title="Insert Image"
        >
          <Image className="w-4 h-4" />
        </button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />

        {/* Audio Recording */}
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-red-50 transition"
            title="Record Audio"
          >
            <Circle className="w-4 h-4 text-red-500" />
            <span className="text-sm">Record</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex items-center gap-2 px-3 py-2 bg-red-500 text-white rounded-lg animate-pulse"
          >
            <Square className="w-4 h-4" />
            <span className="text-sm">Stop</span>
          </button>
        )}

        <div className="h-8 w-px bg-slate-300"></div>

        {/* Clear Canvas */}
        <button
          onClick={clearCanvas}
          className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-red-50 transition"
          title="Clear Canvas"
        >
          <RotateCcw className="w-4 h-4 text-red-500" />
        </button>
      </div>

      {/* Audio Player */}
      {audioUrl && (
        <div className="mb-4 bg-white border border-slate-200 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-600">Audio Note:</div>
            <audio controls src={audioUrl} className="flex-1 h-8" />
          </div>
        </div>
      )}

      {/* Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          className="absolute top-0 left-0 border-2 border-slate-300 rounded-lg bg-white w-full"
        />
        <canvas
          ref={overlayCanvasRef}
          width={800}
          height={500}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          className="relative border-2 border-slate-300 rounded-lg cursor-crosshair w-full"
          style={{ touchAction: 'none' }}
        />
      </div>
      
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <div>💡 Draw shapes - they'll be auto-recognized and perfected</div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 bg-slate-100 rounded">Pen: {penType}</span>
          <span className="px-2 py-1 bg-slate-100 rounded">Template: {template}</span>
        </div>
      </div>
    </div>
  );
};

const BlockMenu = ({ position, onSelect, onClose }) => {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const menuItems = [
    { type: 'paragraph', icon: Type, label: 'Text', desc: 'Plain text paragraph' },
    { type: 'heading', icon: Type, label: 'Heading', desc: 'Large section heading' },
    { type: 'bullet', icon: List, label: 'Bullet List', desc: 'Simple bulleted list' },
    { type: 'numbered', icon: List, label: 'Numbered List', desc: 'Numbered list' },
    { type: 'todo', icon: CheckSquare, label: 'To-do', desc: 'Track tasks' },
    { type: 'toggle', icon: ChevronRight, label: 'Toggle', desc: 'Collapsible section' },
    { type: 'quote', icon: Quote, label: 'Quote', desc: 'Quote block' },
    { type: 'callout', icon: AlertCircle, label: 'Callout', desc: 'Highlighted info box' },
    { type: 'code', icon: Code, label: 'Code', desc: 'Code block' },
    { type: 'divider', icon: Minus, label: 'Divider', desc: 'Horizontal line' },
    { type: 'image', icon: Image, label: 'Image', desc: 'Upload or embed images' },
    { type: 'table', icon: Table, label: 'Table', desc: 'Data table' },
    { type: 'canvas', icon: Pencil, label: 'Canvas', desc: 'Advanced drawing tools' },
  ];

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-xl shadow-2xl border border-slate-200 p-2 w-96 z-50 max-h-96 overflow-y-auto"
      style={{ top: position.top, left: position.left }}
    >
      <div className="text-xs text-slate-400 px-3 py-2 font-semibold uppercase tracking-wide">
        Add Block
      </div>
      <div className="grid grid-cols-1 gap-1">
        {menuItems.map((item) => (
          <button
            key={item.type}
            onClick={() => onSelect(item.type)}
            className="w-full flex items-start gap-3 px-3 py-2.5 hover:bg-slate-100 rounded-lg transition text-left group"
          >
            <div className="p-2 bg-slate-50 group-hover:bg-white rounded-lg">
              <item.icon className="w-4 h-4 text-slate-500" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-slate-800">{item.label}</div>
              <div className="text-xs text-slate-500">{item.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NoteTakingApp;