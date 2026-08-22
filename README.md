# ILoveFiles 🗂️❤️

> A fully functional, free online PDF tools website — inspired by iLovePDF.

🌐 **Live Demo:** [http://localhost:3000](http://localhost:3000)

## Features

- ✅ **20+ PDF Tools** — Merge, Split, Compress, Rotate, Watermark, Sign, Crop & more
- ✅ **100% Browser-Based** — No uploads needed for most tools (uses pdf-lib)
- ✅ **Real PDF Processing** — Powered by [pdf-lib](https://pdf-lib.js.org/) & [PDF.js](https://mozilla.github.io/pdf.js/)
- ✅ **Fully Responsive** — Works on desktop, tablet & mobile
- ✅ **No Dependencies** — Pure HTML, CSS & JavaScript (no build step)
- ✅ **Beautiful UI** — Modern design with animations, modals & toast notifications

## Tools Included

| Category | Tools |
|----------|-------|
| **Organize** | Merge PDF, Split PDF, Rotate PDF, Reorder Pages, OCR PDF |
| **Optimize** | Compress PDF, Repair PDF |
| **Convert** | JPG→PDF, PDF→JPG, Word→PDF, PDF→Word, Excel→PDF, PPT→PDF, HTML→PDF |
| **Security** | Protect PDF, Unlock PDF |
| **Edit** | Watermark PDF, Page Numbers, Sign PDF, Crop PDF |

## Getting Started

### Run Locally

```bash
# Clone the repo
git clone https://github.com/SrivachavG/ilovefiles.git
cd ilovefiles

# Start the server (requires Node.js)
node server.js
```

Then open **http://localhost:3000** in your browser.

### No server? Just open directly

```bash
# Open index.html directly in your browser
start index.html
```

> ⚠️ Some features work best when served over HTTP (localhost) rather than `file://`

## Tech Stack

- **HTML5** — Semantic structure
- **Vanilla CSS** — Custom design system with CSS variables
- **Vanilla JavaScript** — No frameworks
- **[pdf-lib](https://github.com/Hopding/pdf-lib)** — Client-side PDF manipulation
- **[PDF.js](https://mozilla.github.io/pdf.js/)** — PDF rendering
- **Node.js** — Simple local HTTP server (`server.js`)

## Project Structure

```
ilovefiles/
├── index.html      # Main website
├── style.css       # All styling & design system
├── app.js          # PDF tool logic & UI interactions
├── server.js       # Local Node.js HTTP server
├── logo.jpg        # ILoveFiles logo
└── README.md       # This file
```

## License

MIT © 2026 ILoveFiles
