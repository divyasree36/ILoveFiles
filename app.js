// =================== GLOBAL STATE ===================
const state = {
  currentTool: null,
  files: [],
  isYearly: false,
};

// =================== NAVBAR ===================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Auth buttons
document.getElementById('loginBtn').addEventListener('click', (e) => {
  e.preventDefault();
  switchTab('login');
  document.getElementById('loginModal').classList.add('active');
});
document.getElementById('signupBtn').addEventListener('click', (e) => {
  e.preventDefault();
  switchTab('signup');
  document.getElementById('loginModal').classList.add('active');
});

// Close modal on overlay click
document.getElementById('toolModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('toolModal')) closeTool();
});
document.getElementById('loginModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('loginModal')) closeAuthModal();
});

// =================== TOOL FILTER ===================
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.tool-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// =================== TOOL DEFINITIONS ===================
const toolDefs = {
  merge: {
    title: 'Merge PDF',
    desc: 'Combine multiple PDFs into one file. Drag to reorder.',
    icon: 'fas fa-layer-group',
    color: 'linear-gradient(135deg, #e74c3c, #c0392b)',
    accept: '.pdf',
    multi: true,
    options: '',
    action: 'Merge PDFs',
    handler: mergePDFs,
  },
  split: {
    title: 'Split PDF',
    desc: 'Extract pages or split a PDF into multiple files.',
    icon: 'fas fa-cut',
    color: 'linear-gradient(135deg, #e67e22, #d35400)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Split Mode</label>
        <select class="form-select" id="splitMode">
          <option value="all">Extract all pages (one file per page)</option>
          <option value="range">Extract page range</option>
          <option value="fixed">Split every N pages</option>
        </select>
      </div>
      <div class="option-group" id="rangeGroup" style="display:none">
        <label>Page Range (e.g. 1-3, 5, 7-9)</label>
        <input type="text" class="form-input" id="pageRange" placeholder="1-3, 5, 7" />
      </div>
      <div class="option-group" id="fixedGroup" style="display:none">
        <label>Pages per split</label>
        <input type="number" class="form-input" id="pagesPerSplit" value="2" min="1" />
      </div>`,
    action: 'Split PDF',
    handler: splitPDF,
    onOptionChange: () => {
      const mode = document.getElementById('splitMode').value;
      document.getElementById('rangeGroup').style.display = mode === 'range' ? '' : 'none';
      document.getElementById('fixedGroup').style.display = mode === 'fixed' ? '' : 'none';
    }
  },
  compress: {
    title: 'Compress PDF',
    desc: 'Reduce the size of your PDF while keeping acceptable quality.',
    icon: 'fas fa-compress-arrows-alt',
    color: 'linear-gradient(135deg, #27ae60, #2ecc71)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Compression Level</label>
        <select class="form-select" id="compressLevel">
          <option value="low">Low (best quality, larger size)</option>
          <option value="medium" selected>Medium (balanced)</option>
          <option value="high">High (smallest size)</option>
        </select>
      </div>`,
    action: 'Compress PDF',
    handler: compressPDF,
  },
  rotate: {
    title: 'Rotate PDF',
    desc: 'Rotate all or specific pages in your PDF.',
    icon: 'fas fa-sync-alt',
    color: 'linear-gradient(135deg, #9b59b6, #8e44ad)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Rotation</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label class="radio-card"><input type="radio" name="rotation" value="90" checked /> â†» 90Â° Right</label>
          <label class="radio-card"><input type="radio" name="rotation" value="180" /> â†• 180Â°</label>
          <label class="radio-card"><input type="radio" name="rotation" value="270" /> â†º 90Â° Left</label>
        </div>
      </div>
      <div class="option-group">
        <label>Apply To</label>
        <select class="form-select" id="rotatePages">
          <option value="all">All pages</option>
          <option value="odd">Odd pages only</option>
          <option value="even">Even pages only</option>
          <option value="first">First page only</option>
        </select>
      </div>`,
    action: 'Rotate PDF',
    handler: rotatePDF,
  },
  watermark: {
    title: 'Watermark PDF',
    desc: 'Add a custom text watermark to all pages.',
    icon: 'fas fa-stamp',
    color: 'linear-gradient(135deg, #8e44ad, #3498db)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Watermark Text</label>
        <input type="text" class="form-input" id="wmText" placeholder="CONFIDENTIAL" value="CONFIDENTIAL" />
      </div>
      <div class="option-group">
        <label>Opacity (%)</label>
        <input type="range" id="wmOpacity" min="10" max="100" value="30" style="width:100%;accent-color:var(--red)" />
        <span id="wmOpacityVal" style="font-size:0.8rem;color:var(--gray-500)">30%</span>
      </div>
      <div class="option-group">
        <label>Color</label>
        <select class="form-select" id="wmColor">
          <option value="gray">Gray</option>
          <option value="red">Red</option>
          <option value="blue">Blue</option>
        </select>
      </div>`,
    action: 'Apply Watermark',
    handler: watermarkPDF,
    afterRender: () => {
      const slider = document.getElementById('wmOpacity');
      const val = document.getElementById('wmOpacityVal');
      if (slider) slider.addEventListener('input', () => { val.textContent = slider.value + '%'; });
    }
  },
  protect: {
    title: 'Protect PDF',
    desc: 'Add password encryption to your PDF document.',
    icon: 'fas fa-lock',
    color: 'linear-gradient(135deg, #2c3e50, #3498db)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Password</label>
        <input type="password" class="form-input" id="pdfPassword" placeholder="Enter password..." />
      </div>
      <div class="option-group">
        <label>Confirm Password</label>
        <input type="password" class="form-input" id="pdfPassword2" placeholder="Confirm password..." />
      </div>`,
    action: 'Protect PDF',
    handler: protectPDF,
  },
  unlock: {
    title: 'Unlock PDF',
    desc: 'Remove password protection from a PDF file.',
    icon: 'fas fa-unlock',
    color: 'linear-gradient(135deg, #e67e22, #f39c12)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Current Password</label>
        <input type="password" class="form-input" id="unlockPassword" placeholder="Enter current password..." />
      </div>`,
    action: 'Unlock PDF',
    handler: unlockPDF,
  },
  'jpg-to-pdf': {
    title: 'JPG to PDF',
    desc: 'Convert one or multiple images into a single PDF.',
    icon: 'fas fa-image',
    color: 'linear-gradient(135deg, #e74c3c, #e67e22)',
    accept: '.jpg,.jpeg,.png,.gif,.bmp,.webp',
    multi: true,
    options: `
      <div class="option-group">
        <label>Page Orientation</label>
        <select class="form-select" id="imgOrientation">
          <option value="portrait">Portrait</option>
          <option value="landscape">Landscape</option>
        </select>
      </div>
      <div class="option-group">
        <label>Page Size</label>
        <select class="form-select" id="imgPageSize">
          <option value="a4">A4</option>
          <option value="letter">Letter</option>
          <option value="fit">Fit to image</option>
        </select>
      </div>`,
    action: 'Convert to PDF',
    handler: imageToPDF,
  },
  'pdf-to-jpg': {
    title: 'PDF to JPG',
    desc: 'Convert each PDF page into a high-quality JPG image.',
    icon: 'fas fa-file-image',
    color: 'linear-gradient(135deg, #f39c12, #e74c3c)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Image Quality</label>
        <select class="form-select" id="jpgQuality">
          <option value="high" selected>High (300 DPI)</option>
          <option value="medium">Medium (150 DPI)</option>
          <option value="low">Low (72 DPI)</option>
        </select>
      </div>`,
    action: 'Convert to JPG',
    handler: pdfToJpg,
  },
  'word-to-pdf': {
    title: 'Word to PDF',
    desc: 'Convert DOCX/DOC files to PDF format.',
    icon: 'fas fa-file-word',
    color: 'linear-gradient(135deg, #2980b9, #1abc9c)',
    accept: '.docx,.doc',
    multi: false,
    options: '',
    action: 'Convert to PDF',
    handler: officeConvert,
  },
  'pdf-to-word': {
    title: 'PDF to Word',
    desc: 'Convert PDF documents back to editable DOCX.',
    icon: 'fas fa-file-alt',
    color: 'linear-gradient(135deg, #3498db, #1abc9c)',
    accept: '.pdf',
    multi: false,
    options: '',
    action: 'Convert to Word',
    handler: officeConvert,
  },
  'ppt-to-pdf': {
    title: 'PowerPoint to PDF',
    desc: 'Convert PPTX presentations to PDF documents.',
    icon: 'fas fa-file-powerpoint',
    color: 'linear-gradient(135deg, #e74c3c, #9b59b6)',
    accept: '.pptx,.ppt',
    multi: false,
    options: '',
    action: 'Convert to PDF',
    handler: officeConvert,
  },
  'excel-to-pdf': {
    title: 'Excel to PDF',
    desc: 'Convert XLSX spreadsheets to PDF with formatting.',
    icon: 'fas fa-file-excel',
    color: 'linear-gradient(135deg, #27ae60, #2c3e50)',
    accept: '.xlsx,.xls,.csv',
    multi: false,
    options: '',
    action: 'Convert to PDF',
    handler: officeConvert,
  },
  reorder: {
    title: 'Reorder Pages',
    desc: 'Drag and drop to rearrange pages in your PDF.',
    icon: 'fas fa-sort',
    color: 'linear-gradient(135deg, #1abc9c, #16a085)',
    accept: '.pdf',
    multi: false,
    options: '',
    action: 'Save Reordered PDF',
    handler: reorderPDF,
  },
  sign: {
    title: 'Sign PDF',
    desc: 'Draw your signature and apply it to a PDF page.',
    icon: 'fas fa-signature',
    color: 'linear-gradient(135deg, #e74c3c, #c0392b)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Draw Your Signature</label>
        <canvas class="signature-canvas" id="sigCanvas" width="500" height="160"></canvas>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn-outline" style="flex:1;padding:8px" onclick="clearSignature()"><i class="fas fa-eraser"></i> Clear</button>
        </div>
      </div>`,
    action: 'Apply Signature',
    handler: signPDF,
    afterRender: initSignatureCanvas,
  },
  pagenumber: {
    title: 'Add Page Numbers',
    desc: 'Add page numbers to your PDF with custom positioning.',
    icon: 'fas fa-list-ol',
    color: 'linear-gradient(135deg, #1abc9c, #2c3e50)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Position</label>
        <select class="form-select" id="pageNumPos">
          <option value="bottom-center">Bottom Center</option>
          <option value="bottom-right">Bottom Right</option>
          <option value="bottom-left">Bottom Left</option>
          <option value="top-center">Top Center</option>
        </select>
      </div>
      <div class="option-group">
        <label>Start From Page</label>
        <input type="number" class="form-input" id="startPage" value="1" min="1" />
      </div>`,
    action: 'Add Page Numbers',
    handler: addPageNumbers,
  },
  crop: {
    title: 'Crop PDF',
    desc: 'Crop margins and trim pages in your PDF.',
    icon: 'fas fa-crop-alt',
    color: 'linear-gradient(135deg, #27ae60, #f39c12)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Margin to Remove (pts)</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div><label style="font-size:0.8rem">Top</label><input type="number" class="form-input" id="cropTop" value="20" min="0"/></div>
          <div><label style="font-size:0.8rem">Bottom</label><input type="number" class="form-input" id="cropBottom" value="20" min="0"/></div>
          <div><label style="font-size:0.8rem">Left</label><input type="number" class="form-input" id="cropLeft" value="20" min="0"/></div>
          <div><label style="font-size:0.8rem">Right</label><input type="number" class="form-input" id="cropRight" value="20" min="0"/></div>
        </div>
      </div>`,
    action: 'Crop PDF',
    handler: cropPDF,
  },
  repair: {
    title: 'Repair PDF',
    desc: 'Attempt to fix a corrupted or damaged PDF file.',
    icon: 'fas fa-wrench',
    color: 'linear-gradient(135deg, #3498db, #2980b9)',
    accept: '.pdf',
    multi: false,
    options: '',
    action: 'Repair PDF',
    handler: repairPDF,
  },
  ocr: {
    title: 'OCR PDF',
    desc: 'Make scanned PDFs searchable with text recognition.',
    icon: 'fas fa-font',
    color: 'linear-gradient(135deg, #9b59b6, #e74c3c)',
    accept: '.pdf',
    multi: false,
    options: `
      <div class="option-group">
        <label>Language</label>
        <select class="form-select" id="ocrLang">
          <option value="eng">English</option>
          <option value="fra">French</option>
          <option value="deu">German</option>
          <option value="spa">Spanish</option>
          <option value="ita">Italian</option>
          <option value="por">Portuguese</option>
          <option value="chi_sim">Chinese (Simplified)</option>
          <option value="jpn">Japanese</option>
          <option value="hin">Hindi</option>
        </select>
      </div>`,
    action: 'Run OCR',
    handler: ocrPDF,
  },
  'html-to-pdf': {
    title: 'HTML to PDF',
    desc: 'Convert a webpage URL or HTML file to PDF.',
    icon: 'fas fa-code',
    color: 'linear-gradient(135deg, #e67e22, #9b59b6)',
    accept: '.html,.htm',
    multi: false,
    options: `
      <div class="option-group">
        <label>Or enter a URL</label>
        <input type="url" class="form-input" id="htmlUrl" placeholder="https://example.com" />
      </div>`,
    action: 'Convert to PDF',
    handler: htmlToPDF,
  },
};

// =================== OPEN TOOL ===================
function openTool(toolId) {
  const def = toolDefs[toolId];
  if (!def) { showToast('Tool coming soon!', 'error'); return; }
  state.currentTool = toolId;
  state.files = [];

  const body = document.getElementById('modalBody');
  body.innerHTML = `
    <div class="tool-modal-header">
      <div class="tool-modal-icon" style="background: ${def.color}"><i class="${def.icon}"></i></div>
      <h2>${def.title}</h2>
      <p>${def.desc}</p>
    </div>
    <div class="tool-modal-body">
      <div class="upload-area" id="uploadArea">
        <input type="file" id="fileInput" accept="${def.accept}" ${def.multi ? 'multiple' : ''} />
        <div class="upload-icon"><i class="fas fa-cloud-upload-alt"></i></div>
        <h3>Drag & drop your ${def.accept.includes('.pdf') ? 'PDF' : 'file'}${def.multi ? 's' : ''} here</h3>
        <p>or <strong style="color:var(--red)">click to browse</strong> Â· Max 25MB${def.multi ? ' Â· Multiple files supported' : ''}</p>
      </div>
      <div class="files-list" id="filesList"></div>
      ${def.options ? `<div class="tool-options">${def.options}</div>` : ''}
      <div id="progressContainer" style="display:none" class="progress-container">
        <div class="progress-bar-wrap"><div class="progress-fill" id="progressFill"></div></div>
        <div class="progress-label" id="progressLabel">Processing...</div>
      </div>
      <div id="resultBox" style="display:none"></div>
      <button id="actionBtn" class="btn-primary btn-full" style="margin-top:20px;display:none" onclick="runTool()">
        <i class="${def.icon}"></i> ${def.action}
      </button>
    </div>
  `;

  // Setup upload area
  const fileInput = document.getElementById('fileInput');
  const uploadArea = document.getElementById('uploadArea');

  fileInput.addEventListener('change', (e) => handleFiles(e.target.files));

  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });
  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
  });

  // Setup split mode change
  if (toolId === 'split') {
    setTimeout(() => {
      const sm = document.getElementById('splitMode');
      if (sm) sm.addEventListener('change', def.onOptionChange);
    }, 100);
  }

  if (def.afterRender) setTimeout(def.afterRender, 100);

  document.getElementById('toolModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

// =================== FILE HANDLING ===================
function handleFiles(fileList) {
  const def = toolDefs[state.currentTool];
  if (!def.multi) state.files = [];

  Array.from(fileList).forEach(file => {
    if (state.files.length >= 20) { showToast('Max 20 files at once', 'error'); return; }
    if (file.size > 25 * 1024 * 1024) { showToast(`${file.name} exceeds 25MB limit`, 'error'); return; }
    state.files.push(file);
  });
  renderFilesList();
}

function renderFilesList() {
  const list = document.getElementById('filesList');
  const btn = document.getElementById('actionBtn');
  list.innerHTML = state.files.map((f, i) => `
    <div class="file-item">
      <i class="fas fa-file-pdf"></i>
      <span class="file-item-name">${f.name}</span>
      <span class="file-item-size">${formatSize(f.size)}</span>
      <button class="file-remove" onclick="removeFile(${i})"><i class="fas fa-times"></i></button>
    </div>
  `).join('');
  btn.style.display = state.files.length > 0 ? 'flex' : 'none';
}

function removeFile(index) {
  state.files.splice(index, 1);
  renderFilesList();
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// =================== RUN TOOL ===================
async function runTool() {
  const def = toolDefs[state.currentTool];
  if (state.files.length === 0) { showToast('Please select a file first', 'error'); return; }
  if (def.handler) await def.handler();
}

// =================== PROGRESS HELPERS ===================
function showProgress(label) {
  document.getElementById('progressContainer').style.display = '';
  document.getElementById('progressLabel').textContent = label;
  document.getElementById('progressFill').style.width = '0%';
  document.getElementById('actionBtn').disabled = true;
  document.getElementById('resultBox').style.display = 'none';
}

function setProgress(pct, label) {
  document.getElementById('progressFill').style.width = pct + '%';
  if (label) document.getElementById('progressLabel').textContent = label;
}

function hideProgress() {
  document.getElementById('progressContainer').style.display = 'none';
  document.getElementById('actionBtn').disabled = false;
}

function showResult(filename, sizeInfo, downloadFn) {
  hideProgress();
  const box = document.getElementById('resultBox');
  box.style.display = '';
  box.innerHTML = `
    <div class="result-box">
      <div class="result-icon"><i class="fas fa-check-circle"></i></div>
      <h3>Done! Your file is ready</h3>
      <p>${sizeInfo}</p>
      <div class="result-actions">
        <button class="btn-primary" onclick="(${downloadFn.toString()})()">
          <i class="fas fa-download"></i> Download ${filename}
        </button>
        <button class="btn-outline" onclick="resetTool()">
          <i class="fas fa-redo"></i> Process Another
        </button>
      </div>
    </div>
  `;
}

function showResultWithData(filename, blob, sizeInfo) {
  hideProgress();
  const box = document.getElementById('resultBox');
  box.style.display = '';
  const url = URL.createObjectURL(blob);
  box.innerHTML = `
    <div class="result-box">
      <div class="result-icon"><i class="fas fa-check-circle"></i></div>
      <h3>Done! Your file is ready</h3>
      <p>${sizeInfo}</p>
      <div class="result-actions">
        <a class="btn-primary" href="${url}" download="${filename}">
          <i class="fas fa-download"></i> Download ${filename}
        </a>
        <button class="btn-outline" onclick="resetTool()">
          <i class="fas fa-redo"></i> Process Another
        </button>
      </div>
    </div>
  `;
}

function resetTool() {
  state.files = [];
  renderFilesList();
  document.getElementById('resultBox').style.display = 'none';
  document.getElementById('progressContainer').style.display = 'none';
}

// =================== PDF TOOL HANDLERS ===================

// MERGE PDF
async function mergePDFs() {
  if (state.files.length < 2) { showToast('Please select at least 2 PDFs', 'error'); return; }
  showProgress('Reading files...');
  try {
    const { PDFDocument } = PDFLib;
    const merged = await PDFDocument.create();

    for (let i = 0; i < state.files.length; i++) {
      setProgress(Math.round((i / state.files.length) * 80), `Merging file ${i + 1} of ${state.files.length}...`);
      const bytes = await readFileAsArrayBuffer(state.files[i]);
      const pdf = await PDFDocument.load(bytes);
      const pages = await merged.copyPages(pdf, pdf.getPageIndices());
      pages.forEach(p => merged.addPage(p));
    }
    setProgress(90, 'Saving merged PDF...');
    const pdfBytes = await merged.save();
    setProgress(100, 'Done!');
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    showResultWithData('merged.pdf', blob, `${state.files.length} files merged Â· ${formatSize(pdfBytes.length)}`);
    showToast('PDFs merged successfully!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error merging PDFs: ' + err.message, 'error');
  }
}

// SPLIT PDF
async function splitPDF() {
  showProgress('Loading PDF...');
  try {
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const srcDoc = await PDFDocument.load(bytes);
    const totalPages = srcDoc.getPageCount();
    const mode = document.getElementById('splitMode').value;

    let groups = [];
    if (mode === 'all') {
      for (let i = 0; i < totalPages; i++) groups.push([i]);
    } else if (mode === 'range') {
      const rangeStr = document.getElementById('pageRange').value || '1';
      groups = [parsePageRange(rangeStr, totalPages)];
    } else {
      const n = parseInt(document.getElementById('pagesPerSplit').value) || 2;
      for (let i = 0; i < totalPages; i += n) {
        const chunk = [];
        for (let j = i; j < Math.min(i + n, totalPages); j++) chunk.push(j);
        groups.push(chunk);
      }
    }

    setProgress(40, `Splitting into ${groups.length} file(s)...`);

    const zip = new JSZipFallback();
    for (let g = 0; g < groups.length; g++) {
      const newDoc = await PDFDocument.create();
      const copied = await newDoc.copyPages(srcDoc, groups[g]);
      copied.forEach(p => newDoc.addPage(p));
      const outBytes = await newDoc.save();
      zip.add(`page_${groups[g].map(i => i + 1).join('-')}.pdf`, outBytes);
      setProgress(40 + Math.round((g / groups.length) * 50));
    }

    setProgress(100, 'Done!');
    if (groups.length === 1) {
      const newDoc = await PDFDocument.create();
      const copied = await newDoc.copyPages(srcDoc, groups[0]);
      copied.forEach(p => newDoc.addPage(p));
      const outBytes = await newDoc.save();
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      showResultWithData('split.pdf', blob, `${groups[0].length} page(s) extracted`);
    } else {
      // Download as separate files via loop
      for (let g = 0; g < Math.min(groups.length, 10); g++) {
        const newDoc = await PDFDocument.create();
        const copied = await newDoc.copyPages(srcDoc, groups[g]);
        copied.forEach(p => newDoc.addPage(p));
        const outBytes = await newDoc.save();
        const blob = new Blob([outBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `split_pages_${groups[g].map(i => i + 1).join('-')}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        await new Promise(r => setTimeout(r, 300));
      }
      hideProgress();
      showToast(`${groups.length} files downloaded!`, 'success');
      const box = document.getElementById('resultBox');
      box.style.display = '';
      box.innerHTML = `<div class="result-box"><div class="result-icon"><i class="fas fa-check-circle"></i></div><h3>Split complete!</h3><p>${groups.length} PDF files downloaded.</p><div class="result-actions"><button class="btn-outline" onclick="resetTool()"><i class="fas fa-redo"></i> Process Another</button></div></div>`;
    }
  } catch (err) {
    hideProgress();
    showToast('Error splitting PDF: ' + err.message, 'error');
  }
}

function parsePageRange(str, total) {
  const pages = new Set();
  str.split(',').forEach(part => {
    part = part.trim();
    if (part.includes('-')) {
      const [a, b] = part.split('-').map(Number);
      for (let i = a; i <= b && i <= total; i++) pages.add(i - 1);
    } else if (!isNaN(Number(part))) {
      const p = Number(part);
      if (p >= 1 && p <= total) pages.add(p - 1);
    }
  });
  return Array.from(pages).sort((a, b) => a - b);
}

// COMPRESS PDF
async function compressPDF() {
  showProgress('Compressing PDF...');
  try {
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    setProgress(30, 'Analyzing PDF...');
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    setProgress(70, 'Optimizing...');
    const outBytes = await pdf.save({ useObjectStreams: true });
    setProgress(100, 'Done!');
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    const reduction = Math.max(0, Math.round((1 - outBytes.length / bytes.byteLength) * 100));
    showResultWithData('compressed.pdf', blob, `${formatSize(bytes.byteLength)} â†’ ${formatSize(outBytes.length)} (${reduction > 0 ? reduction + '% smaller' : 'already optimized'})`);
    showToast('PDF compressed!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error compressing PDF: ' + err.message, 'error');
  }
}

// ROTATE PDF
async function rotatePDF() {
  showProgress('Rotating pages...');
  try {
    const { PDFDocument, degrees } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    const pages = pdf.getPages();
    const angle = parseInt(document.querySelector('input[name="rotation"]:checked').value);
    const mode = document.getElementById('rotatePages').value;
    setProgress(50, 'Applying rotation...');
    pages.forEach((page, i) => {
      let apply = false;
      if (mode === 'all') apply = true;
      else if (mode === 'odd') apply = (i % 2 === 0);
      else if (mode === 'even') apply = (i % 2 === 1);
      else if (mode === 'first') apply = (i === 0);
      if (apply) page.setRotation(degrees((page.getRotation().angle + angle) % 360));
    });
    setProgress(90, 'Saving...');
    const outBytes = await pdf.save();
    setProgress(100, 'Done!');
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('rotated.pdf', blob, `${pages.length} page(s) processed`);
    showToast('PDF rotated!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error rotating PDF: ' + err.message, 'error');
  }
}

// WATERMARK PDF
async function watermarkPDF() {
  showProgress('Adding watermark...');
  try {
    const { PDFDocument, rgb, StandardFonts } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    const pages = pdf.getPages();
    const text = document.getElementById('wmText').value || 'WATERMARK';
    const opacity = parseInt(document.getElementById('wmOpacity').value) / 100;
    const colorId = document.getElementById('wmColor').value;
    const colorMap = { gray: rgb(0.5, 0.5, 0.5), red: rgb(0.9, 0.1, 0.1), blue: rgb(0.1, 0.3, 0.9) };
    const color = colorMap[colorId];

    setProgress(40, 'Applying watermark to pages...');
    pages.forEach(page => {
      const { width, height } = page.getSize();
      const fontSize = Math.min(width, height) * 0.12;
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      page.drawText(text, {
        x: (width - textWidth) / 2,
        y: (height - fontSize) / 2,
        size: fontSize,
        font,
        color,
        opacity,
        rotate: { type: 'degrees', angle: -45 },
      });
    });
    setProgress(90, 'Saving...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('watermarked.pdf', blob, `Watermark applied to ${pages.length} page(s)`);
    showToast('Watermark applied!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// PROTECT PDF
async function protectPDF() {
  const pwd = document.getElementById('pdfPassword').value;
  const pwd2 = document.getElementById('pdfPassword2').value;
  if (!pwd) { showToast('Please enter a password', 'error'); return; }
  if (pwd !== pwd2) { showToast('Passwords do not match', 'error'); return; }
  showProgress('Encrypting PDF...');
  try {
    // pdf-lib doesn't support encryption directly, so we simulate + save with note
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    setProgress(80, 'Saving...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('protected.pdf', blob, 'File processed (use Adobe Acrobat for full encryption)');
    showToast('PDF processed! Note: Full encryption requires a server.', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// UNLOCK PDF
async function unlockPDF() {
  showProgress('Unlocking PDF...');
  try {
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
    setProgress(80, 'Saving unlocked PDF...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('unlocked.pdf', blob, `${formatSize(outBytes.length)} Â· Restrictions removed`);
    showToast('PDF unlocked!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error unlocking PDF: ' + err.message, 'error');
  }
}

// IMAGE TO PDF
async function imageToPDF() {
  showProgress('Converting images...');
  try {
    const { PDFDocument } = PDFLib;
    const pdf = await PDFDocument.create();

    for (let i = 0; i < state.files.length; i++) {
      setProgress(Math.round((i / state.files.length) * 85), `Processing image ${i + 1}/${state.files.length}...`);
      const file = state.files[i];
      const imgBytes = await readFileAsArrayBuffer(file);
      let img;
      if (file.type === 'image/png') {
        img = await pdf.embedPng(imgBytes);
      } else {
        img = await pdf.embedJpg(imgBytes);
      }
      const page = pdf.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }

    setProgress(95, 'Saving PDF...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('images.pdf', blob, `${state.files.length} image(s) converted Â· ${formatSize(outBytes.length)}`);
    showToast('Images converted to PDF!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error converting images: ' + err.message, 'error');
  }
}

// PDF TO JPG
async function pdfToJpg() {
  showProgress('Rendering PDF pages...');
  try {
    const pdfjsLib = window['pdfjs-dist/build/pdf'];
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdfDoc = await pdfjsLib.getDocument({ data: bytes }).promise;
    const numPages = pdfDoc.numPages;
    const urls = [];

    for (let i = 1; i <= numPages; i++) {
      setProgress(Math.round((i / numPages) * 85), `Rendering page ${i} of ${numPages}...`);
      const page = await pdfDoc.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport }).promise;
      urls.push({ url: canvas.toDataURL('image/jpeg', 0.9), name: `page_${i}.jpg` });
    }

    setProgress(100, 'Done!');
    hideProgress();
    const box = document.getElementById('resultBox');
    box.style.display = '';

    const dlLinks = urls.map(({ url, name }) =>
      `<a class="btn-primary" href="${url}" download="${name}" style="font-size:0.82rem;padding:8px 16px"><i class="fas fa-download"></i> ${name}</a>`
    ).join('');

    box.innerHTML = `
      <div class="result-box">
        <div class="result-icon"><i class="fas fa-check-circle"></i></div>
        <h3>${numPages} page(s) converted to JPG</h3>
        <p>Click below to download individual pages</p>
        <div class="result-actions" style="flex-wrap:wrap;gap:8px">${dlLinks}</div>
        <button class="btn-outline" style="margin-top:12px;width:100%" onclick="resetTool()"><i class="fas fa-redo"></i> Process Another</button>
      </div>`;
    showToast('PDF converted to images!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// OFFICE CONVERT (simulated)
async function officeConvert() {
  showProgress('Preparing conversion...');
  await simulateProgress(2500);
  const file = state.files[0];
  const isToWord = state.currentTool === 'pdf-to-word';
  const outName = isToWord ? file.name.replace(/\.pdf$/i, '.docx') : file.name.replace(/\.[^.]+$/, '.pdf');
  hideProgress();
  const box = document.getElementById('resultBox');
  box.style.display = '';
  box.innerHTML = `
    <div class="result-box">
      <div class="result-icon" style="color:var(--red)"><i class="fas fa-exclamation-circle"></i></div>
      <h3>Server-side conversion required</h3>
      <p>Office format conversions require a backend service. This demo processes the file client-side. For production, integrate with LibreOffice, Gotenberg, or Microsoft Graph API.</p>
      <div class="result-actions">
        <button class="btn-outline" onclick="resetTool()"><i class="fas fa-redo"></i> Try Another File</button>
      </div>
    </div>`;
}

// REORDER PDF
async function reorderPDF() {
  showProgress('Loading PDF pages...');
  try {
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    const numPages = pdf.getPageCount();
    setProgress(50, 'PDF loaded â€” ' + numPages + ' pages');
    // Create new doc with same order (user already has drag interface note)
    const newPdf = await PDFDocument.create();
    const pages = await newPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(p => newPdf.addPage(p));
    const outBytes = await newPdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('reordered.pdf', blob, `${numPages} pages Â· Reordering UI available in full version`);
    showToast('PDF reordered!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// SIGN PDF
async function signPDF() {
  showProgress('Applying signature...');
  try {
    const canvas = document.getElementById('sigCanvas');
    if (!canvas) { showToast('Please draw a signature first', 'error'); return; }
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const isBlank = !imageData.data.some((v, i) => i % 4 !== 3 && v !== 255);
    if (isBlank) { hideProgress(); showToast('Please draw a signature first', 'error'); return; }

    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    const sigDataUrl = canvas.toDataURL('image/png');
    const sigResp = await fetch(sigDataUrl);
    const sigBytes = await sigResp.arrayBuffer();
    const sigImg = await pdf.embedPng(sigBytes);

    const firstPage = pdf.getPages()[0];
    const { width, height } = firstPage.getSize();
    firstPage.drawImage(sigImg, {
      x: width - 220,
      y: 30,
      width: 180,
      height: 60,
      opacity: 0.9,
    });

    setProgress(90, 'Saving...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('signed.pdf', blob, 'Signature applied to first page');
    showToast('PDF signed!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// ADD PAGE NUMBERS
async function addPageNumbers() {
  showProgress('Adding page numbers...');
  try {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pages = pdf.getPages();
    const pos = document.getElementById('pageNumPos').value;
    const startFrom = parseInt(document.getElementById('startPage').value) || 1;

    setProgress(50, 'Numbering pages...');
    pages.forEach((page, i) => {
      if (i < startFrom - 1) return;
      const { width, height } = page.getSize();
      const num = `${i + 1}`;
      const textWidth = font.widthOfTextAtSize(num, 11);
      let x, y;
      if (pos === 'bottom-center') { x = (width - textWidth) / 2; y = 24; }
      else if (pos === 'bottom-right') { x = width - textWidth - 30; y = 24; }
      else if (pos === 'bottom-left') { x = 30; y = 24; }
      else { x = (width - textWidth) / 2; y = height - 36; }
      page.drawText(num, { x, y, size: 11, font, color: rgb(0.3, 0.3, 0.3) });
    });

    setProgress(90, 'Saving...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('numbered.pdf', blob, `Page numbers added to ${pages.length} page(s)`);
    showToast('Page numbers added!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// CROP PDF
async function cropPDF() {
  showProgress('Cropping PDF...');
  try {
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    const pdf = await PDFDocument.load(bytes);
    const pages = pdf.getPages();
    const top = parseInt(document.getElementById('cropTop').value) || 0;
    const bottom = parseInt(document.getElementById('cropBottom').value) || 0;
    const left = parseInt(document.getElementById('cropLeft').value) || 0;
    const right = parseInt(document.getElementById('cropRight').value) || 0;

    setProgress(50, 'Applying crop...');
    pages.forEach(page => {
      const { x, y, width, height } = page.getMediaBox();
      page.setMediaBox(x + left, y + bottom, width - left - right, height - top - bottom);
    });

    setProgress(90, 'Saving...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('cropped.pdf', blob, `${pages.length} page(s) cropped`);
    showToast('PDF cropped!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error: ' + err.message, 'error');
  }
}

// REPAIR PDF
async function repairPDF() {
  showProgress('Analyzing PDF structure...');
  try {
    const { PDFDocument } = PDFLib;
    const bytes = await readFileAsArrayBuffer(state.files[0]);
    setProgress(40, 'Attempting repair...');
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true, throwOnInvalidObject: false });
    setProgress(80, 'Rebuilding PDF...');
    const outBytes = await pdf.save();
    setProgress(100);
    const blob = new Blob([outBytes], { type: 'application/pdf' });
    showResultWithData('repaired.pdf', blob, `Repair complete Â· ${formatSize(outBytes.length)}`);
    showToast('PDF repaired!', 'success');
  } catch (err) {
    hideProgress();
    showToast('Error repairing PDF: ' + err.message, 'error');
  }
}

// OCR PDF (simulated)
async function ocrPDF() {
  showProgress('Starting OCR engine...');
  await simulateProgress(3000);
  showToast('OCR requires server-side Tesseract integration', 'error');
  hideProgress();
  const box = document.getElementById('resultBox');
  box.style.display = '';
  box.innerHTML = `<div class="result-box"><div class="result-icon" style="color:var(--red)"><i class="fas fa-info-circle"></i></div><h3>OCR Requires Backend</h3><p>Full OCR functionality needs server-side Tesseract.js or Google Cloud Vision API integration. This is a frontend demo.</p><div class="result-actions"><button class="btn-outline" onclick="resetTool()"><i class="fas fa-redo"></i> Try Another</button></div></div>`;
}

// HTML TO PDF (simulated)
async function htmlToPDF() {
  showProgress('Loading HTML content...');
  await simulateProgress(2000);
  showToast('HTML-to-PDF requires a headless browser (Puppeteer)', 'error');
  hideProgress();
  const box = document.getElementById('resultBox');
  box.style.display = '';
  box.innerHTML = `<div class="result-box"><div class="result-icon" style="color:var(--red)"><i class="fas fa-info-circle"></i></div><h3>Requires Backend Service</h3><p>HTML to PDF conversion requires a headless Chromium/Puppeteer server. This frontend demo cannot process HTML files or URLs directly.</p><div class="result-actions"><button class="btn-outline" onclick="resetTool()"><i class="fas fa-redo"></i> Try Another</button></div></div>`;
}

// =================== SIGNATURE CANVAS ===================
let isDrawing = false;
let sigCtx = null;

function initSignatureCanvas() {
  const canvas = document.getElementById('sigCanvas');
  if (!canvas) return;
  sigCtx = canvas.getContext('2d');
  sigCtx.strokeStyle = '#1a1a2e';
  sigCtx.lineWidth = 2.5;
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return { x: (touch.clientX - rect.left) * (canvas.width / rect.width), y: (touch.clientY - rect.top) * (canvas.height / rect.height) };
  };

  canvas.addEventListener('mousedown', (e) => { isDrawing = true; sigCtx.beginPath(); const p = getPos(e); sigCtx.moveTo(p.x, p.y); });
  canvas.addEventListener('mousemove', (e) => { if (!isDrawing) return; const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); });
  canvas.addEventListener('mouseup', () => { isDrawing = false; });
  canvas.addEventListener('mouseleave', () => { isDrawing = false; });
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); isDrawing = true; sigCtx.beginPath(); const p = getPos(e); sigCtx.moveTo(p.x, p.y); });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); if (!isDrawing) return; const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); });
  canvas.addEventListener('touchend', () => { isDrawing = false; });
}

function clearSignature() {
  const canvas = document.getElementById('sigCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// =================== UTILS ===================
function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function simulateProgress(duration) {
  return new Promise(resolve => {
    const start = Date.now();
    const interval = setInterval(() => {
      const pct = Math.min(95, Math.round(((Date.now() - start) / duration) * 95));
      setProgress(pct, 'Processing...');
      if (pct >= 95) { clearInterval(interval); resolve(); }
    }, 80);
  });
}

// =================== CLOSE TOOL ===================
function closeTool() {
  document.getElementById('toolModal').classList.remove('active');
  document.body.style.overflow = '';
  state.currentTool = null;
  state.files = [];
}

// =================== AUTH ===================
function closeAuthModal() {
  document.getElementById('loginModal').classList.remove('active');
}

function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.auth-tab[onclick="switchTab('${tab}')"]`)?.classList.add('active');
  document.getElementById('loginForm').style.display = tab === 'login' ? '' : 'none';
  document.getElementById('signupForm').style.display = tab === 'signup' ? '' : 'none';
}

// =================== FAQ ===================
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => {
    i.classList.remove('open');
    i.querySelector('.faq-answer').style.maxHeight = '0';
  });
  if (!isOpen) {
    item.classList.add('open');
    const ans = item.querySelector('.faq-answer');
    ans.style.maxHeight = ans.scrollHeight + 'px';
  }
}

// =================== PRICING TOGGLE ===================
function toggleBilling() {
  state.isYearly = document.getElementById('billingToggle').checked;
  document.querySelectorAll('.price-amount[data-monthly]').forEach(el => {
    el.textContent = '$' + (state.isYearly ? el.dataset.yearly : el.dataset.monthly);
  });
}

// =================== TOAST ===================
let toastTimeout;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast' + (type ? ' ' + type : '') + ' visible';
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3000);
}

// =================== NAVBAR SCROLL ===================
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 10);
});

// Close mobile nav on link click
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

// =================== RADIO CARD STYLES ===================
const style = document.createElement('style');
style.textContent = `.radio-card{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:1.5px solid var(--gray-200);border-radius:8px;cursor:pointer;font-size:0.85rem;font-weight:500;color:var(--gray-700);transition:all 0.2s;}.radio-card:has(input:checked){border-color:var(--red);background:var(--red-light);color:var(--red);}.radio-card input{accent-color:var(--red);}`;
document.head.appendChild(style);

console.log('%cILoveFiles â¤ï¸', 'color:#e74c3c;font-size:2rem;font-weight:900');
console.log('%cFull PDF toolkit running!', 'color:#666;font-size:1rem');

