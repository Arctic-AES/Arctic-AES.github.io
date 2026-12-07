import React, { useEffect, useRef, useState } from 'react';
import { Archive, Check, Download, File, Folder, FolderPlus, Pencil, Search, Eye, Trash2, Upload, X } from 'lucide-react';
import { ALL_FILES, GENERAL_FILES, emptyWorkspace, fileExtension, fileSize, projectFileLibrary, removeFileGroup } from './projectFiles.js';
import { readProjectFiles, saveProjectFiles } from './projectFileStore.js';
import './projectFiles.css';
import FilePreview from './FilePreview.jsx';
import { filePreviewKind } from './filePreview.js';

const uid = () => `local:${crypto.randomUUID()}`;

export default function ProjectFiles({ project }) {
  const [workspace, setWorkspace] = useState(emptyWorkspace);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [undo, setUndo] = useState(null);
  const [active, setActive] = useState(ALL_FILES);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('name');
  const [folderForm, setFolderForm] = useState(null);
  const [editingFile, setEditingFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [previewId, setPreviewId] = useState(null);
  const previewTrigger = useRef(null);
  const input = useRef(null);
  const location = useRef(null);
  const alive = useRef(true);
  const saving = useRef(false);
  const dragDepth = useRef(0);
  const library = projectFileLibrary(project, workspace);
  const previewFile = library.files.find(file => file.id === previewId && file.local);
  const previewPanelId = `project-file-preview-${project.id}`;
  const group = library.groups.find(item => item.id === active);
  const currentGroup = group ? group.id : GENERAL_FILES;
  const locked = busy || !ready;
  const focusFiles = () => requestAnimationFrame(() => location.current?.focus());
  const closePreview = () => { setPreviewId(null); requestAnimationFrame(() => { if (previewTrigger.current?.isConnected) previewTrigger.current.focus({preventScroll:true}); else location.current?.focus({preventScroll:true}); }); };
  useEffect(() => { if (previewId && !previewFile) { setPreviewId(null); focusFiles(); } }, [previewId, previewFile]);
  const names = new Map([[GENERAL_FILES, 'General'], ...library.groups.map(item => [item.id, item.name])]);

  const load = async () => {
    setError('');
    try {
      const stored = await readProjectFiles(project.id);
      if (alive.current) { setWorkspace(stored); setReady(true); }
    } catch {
      if (alive.current) setError('Local file storage could not open. Enable site storage, leave private browsing, or try another browser, then retry. Published files are still available.');
    }
  };
  useEffect(() => { alive.current = true; load(); return () => { alive.current = false; }; }, []);

  const commit = async (next, message, allowUndo = false) => {
    if (saving.current || !ready) return false;
    saving.current = true; setBusy(true); setError('');
    try {
      await saveProjectFiles(project.id, next);
      if (alive.current) {
        setUndo(allowUndo ? { workspace, active } : null);
        setWorkspace(next); setNotice(message);
      }
      return true;
    } catch {
      if (alive.current) setError('These changes were not saved. Browser storage may be full or unavailable. Remove unneeded local files or free site storage, then try again.');
      return false;
    } finally {
      saving.current = false;
      if (alive.current) setBusy(false);
    }
  };

  const addFiles = async (selected) => {
    const files = Array.from(selected || []);
    if (!files.length || locked || saving.current) return;
    const records = files.map(file => ({ id: uid(), name: file.name, size: file.size, type: file.type, lastModified: file.lastModified, addedAt: Date.now(), groupId: active === ALL_FILES ? GENERAL_FILES : currentGroup, blob: file }));
    await commit({ ...workspace, files: [...workspace.files, ...records] }, `${records.length} ${records.length === 1 ? 'file' : 'files'} saved to ${names.get(records[0].groupId)} in this browser.`);
  };

  const saveFolder = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    if (!name) return;
    const existing = folderForm.id;
    const id = existing || uid();
    const groups = existing ? workspace.groups.map(item => item.id === id ? { ...item, name, notes } : item) : [...workspace.groups, { id, name, notes }];
    if (await commit({ ...workspace, groups }, existing ? 'Folder updated.' : `${name} created in this browser.`)) {
      setFolderForm(null); setActive(id); setQuery('');
      focusFiles();
    }
  };

  const download = file => {
    const href = URL.createObjectURL(new Blob([file.blob], { type: 'application/octet-stream' }));
    const link = document.createElement('a');
    link.href = href; link.download = file.name; document.body.append(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 30000);
  };

  const files = library.files.filter(file => (active === ALL_FILES || file.groupId === active) && `${file.name} ${file.description || ''}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === 'recent' ? (b.addedAt || 0) - (a.addedAt || 0) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name, undefined, { numeric: true }));
  const localBytes = workspace.files.reduce((total, file) => total + (file.size || 0), 0);
  const counts = id => library.files.filter(file => id === ALL_FILES || file.groupId === id).length;
  const isFileDrag = event => Array.from(event.dataTransfer.types || []).includes('Files');

  return <section className="project-files" aria-labelledby={`files-heading-${project.id}`} aria-busy={busy}>
    <div className="files-heading"><div className="extras-heading"><Archive size={19}/><h3 id={`files-heading-${project.id}`}>Project files</h3></div><span className="files-total mono">{library.files.length} files · {library.groups.length} folders</span></div>
    <p className="files-intro">Keep simulation runs, CAD, results, code, and reports together. Each folder can hold any file type.</p>
    <div className="files-storage-note"><span className="files-storage-label">Local workspace</span><p>Files you add here stay in this browser and survive a refresh. They are not uploaded or published. Keep your originals; clearing site data removes local files.</p>{workspace.files.length > 0 && <span>{fileSize(localBytes)} stored locally</span>}</div>
    <div className="files-actions"><button type="button" className="files-primary" disabled={locked} onClick={() => input.current?.click()}><Upload size={16}/>{busy ? 'Saving…' : 'Add files'}</button><button type="button" disabled={locked} onClick={() => setFolderForm({ name: '', notes: '' })}><FolderPlus size={16}/>New folder / run</button><input ref={input} type="file" multiple className="files-native-input" tabIndex={-1} aria-label="Choose project files" disabled={locked} onChange={async event => { const picked = Array.from(event.target.files || []); event.target.value = ''; await addFiles(picked); }}/></div>
    {folderForm && <form className="files-folder-form" onSubmit={saveFolder}><label>Folder / run name<input name="name" defaultValue={folderForm.name} placeholder="e.g. Run 01 — Baseline" required maxLength={160} autoFocus disabled={busy}/></label><label>Notes <span>(optional)</span><textarea name="notes" defaultValue={folderForm.notes} placeholder="Mesh, solver settings, boundary conditions, or what changed in this run." rows={3} maxLength={4000} disabled={busy}/></label><div><button type="submit" disabled={locked}><Check size={15}/>Save folder</button><button type="button" disabled={busy} onClick={() => setFolderForm(null)}><X size={15}/>Cancel</button></div></form>}
    {error && <div className="files-error" role="alert"><p>{error}</p>{!ready && <button type="button" onClick={load}>Retry local storage</button>}</div>}
    {!ready && !error && <p className="files-feedback" role="status">Opening local workspace…</p>}
    <div className="files-feedback" role="status"><span>{notice}</span>{undo && <button type="button" disabled={locked} onClick={async () => { const previous = undo; if (await commit(previous.workspace, 'Removal undone.')) { setActive(previous.active); focusFiles(); } }}>Undo removal</button>}</div>
    <div className="files-browser">
      <nav className="files-folders" aria-label="Project file folders">
        {[{ id: ALL_FILES, name: 'All files', icon: Archive }, { id: GENERAL_FILES, name: 'General', icon: Folder }, ...library.groups.map(item => ({ ...item, icon: Folder }))].map(item => <button key={item.id} type="button" aria-pressed={active === item.id} onClick={() => { setActive(item.id); setQuery(''); setEditingFile(null); setPreviewId(null); }}><item.icon size={16}/><span>{item.name}{item.id !== ALL_FILES && item.id !== GENERAL_FILES && <small>{item.local ? 'This browser' : 'Published'}</small>}</span><span className="files-count">{counts(item.id)}</span></button>)}
      </nav>
      <div className="files-content">
        <div className="files-location"><div><span className="eyebrow">FILES /</span><h4 ref={location} tabIndex={-1}>{active === ALL_FILES ? 'All files' : names.get(active) || 'General'}</h4></div>{group?.local && <div className="files-folder-tools"><button type="button" disabled={locked} aria-label={`Edit folder ${group.name}`} onClick={() => setFolderForm(group)}><Pencil size={15}/></button><button type="button" disabled={locked} aria-label={`Remove folder ${group.name} and move files to General`} onClick={async () => { if (await commit(removeFileGroup(workspace, group.id), 'Folder removed. Its files moved to General.', true)) { setActive(GENERAL_FILES); focusFiles(); } }}><Trash2 size={15}/></button></div>}</div>
        {group?.notes && <p className="files-run-notes">{group.notes}</p>}
        <div className="files-controls"><label className="files-search"><Search size={15}/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a file…" aria-label="Search files in selected folder"/></label><label className="files-sort"><span>Sort</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="name">Name</option><option value="recent">Recently added</option></select></label></div>
        {previewFile && <FilePreview key={previewFile.id} file={previewFile} id={previewPanelId} onClose={closePreview} onDownload={download}/>}
        <div className={`files-dropzone ${dragging ? 'is-dragging' : ''}`} onDragEnter={event => { if (!isFileDrag(event)) return; event.preventDefault(); dragDepth.current++; setDragging(true); }} onDragOver={event => { if (isFileDrag(event)) { event.preventDefault(); event.dataTransfer.dropEffect = locked ? 'none' : 'copy'; } }} onDragLeave={event => { if (!isFileDrag(event)) return; event.preventDefault(); dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }} onDrop={event => { event.preventDefault(); dragDepth.current = 0; setDragging(false); addFiles(event.dataTransfer.files); }}>
          <div className="files-drop-hint"><Upload size={14}/>{dragging ? 'Drop files to add them here' : `Drop files here, or use Add files${active === ALL_FILES ? ' to add to General' : ''}.`}</div>
          {files.length ? <ul className="files-list">{files.map(file => <li key={file.id} className="files-row"><div className="files-type" aria-hidden="true"><File size={20}/><span>{fileExtension(file.name)}</span></div><div className="files-file-info">{editingFile === file.id ? <form className="files-rename" onSubmit={async event => { event.preventDefault(); const name = String(new FormData(event.currentTarget).get('filename') || '').trim(); if (name && await commit({ ...workspace, files: workspace.files.map(item => item.id === file.id ? { ...item, name } : item) }, 'File renamed.')) { setEditingFile(null); focusFiles(); } }}><input name="filename" defaultValue={file.name} required maxLength={255} aria-label="File name" autoFocus disabled={busy}/><button type="submit" disabled={locked} aria-label="Save file name"><Check size={15}/></button><button type="button" onClick={() => setEditingFile(null)} aria-label="Cancel file rename"><X size={15}/></button></form> : <h5>{file.name}</h5>}<div className="files-file-meta"><span>{file.local ? 'This browser' : 'Published'}</span>{fileSize(file.size) && <span>{fileSize(file.size)}</span>}{active === ALL_FILES && <span>{names.get(file.groupId)}</span>}</div>{file.description && <p>{file.description}</p>}{file.local && <label className="files-move"><span>Folder</span><select value={file.groupId} disabled={locked} aria-label={`Move ${file.name} to folder`} onChange={event => commit({ ...workspace, files: workspace.files.map(item => item.id === file.id ? { ...item, groupId: event.target.value } : item) }, 'File moved.')}><option value={GENERAL_FILES}>General</option>{library.groups.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}</div><div className="files-file-actions">{file.local ? <>{filePreviewKind(file) && <button type="button" aria-label={`Preview ${file.name}`} aria-controls={previewId === file.id ? previewPanelId : undefined} aria-expanded={previewId === file.id} onClick={event => { if (previewId === file.id) closePreview(); else { previewTrigger.current = event.currentTarget; setPreviewId(file.id); } }}><Eye size={16}/></button>}<button type="button" onClick={() => download(file)} aria-label={`Download ${file.name}`}><Download size={16}/></button><button type="button" disabled={locked} aria-label={`Rename ${file.name}`} onClick={() => setEditingFile(file.id)}><Pencil size={15}/></button><button type="button" disabled={locked} aria-label={`Remove ${file.name} from this browser`} onClick={async () => { if (await commit({ ...workspace, files: workspace.files.filter(item => item.id !== file.id) }, `${file.name} removed from this browser.`, true)) focusFiles(); }}><Trash2 size={15}/></button></> : file.href ? <a href={file.href} download={file.name} target="_blank" rel="noreferrer" aria-label={`Open or download ${file.name}`}><Download size={16}/><span>Open / download</span></a> : <span className="files-unavailable">Link unavailable</span>}</div></li>)}</ul> : <div className="files-empty"><Folder size={30} strokeWidth={1}/><h5>{query ? 'No matching files' : 'No files here yet'}</h5><p>{query ? 'Try another filename or clear your search.' : 'Create a run folder and add its simulation inputs, results, and supporting files.'}</p>{query && <button type="button" onClick={() => setQuery('')}>Clear search</button>}</div>}
        </div>
      </div>
    </div>
  </section>;
}
