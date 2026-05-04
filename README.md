# 🟢 Big Green Download Button

Absolutely enormous, deeply unnecessary—but incredibly useful—download buttons for GitHub, GitLab, and Bitbucket repositories.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-brightgreen)
![License](https://img.shields.io/badge/License-MIT-yellow)
![Version](https://img.shields.io/badge/Version-2.1.0-blue)

---

## What It Does

Click the massive green button. Your repository downloads instantly. No menus, no fiddling—just one enormous button that dominates the page and makes downloading stupidly easy.

Perfect for:
- Quickly downloading a repo as `.zip`
- Cloning repositories without typing commands
- Grabbing project files from any supported platform
- Making your git experience unnecessarily visual

---

## Supported Platforms 🧩

| Platform   | Support | Clone | Download |
|-----------|---------|-------|----------|
| **GitHub**    | ✅ | Yes | Yes |
| **GitLab**    | ✅ | Yes | Yes |
| **Bitbucket** | ✅ | Yes | Yes |

---

## Features 🌟

- **Massive Download Button** — Takes up significant real estate for maximum impact
- **Multiple Repositories** — Works on any GitHub, GitLab, or Bitbucket repository page
- **Clone via HTTPS/SSH** — Quick access to clone URLs
- **Direct `.zip` Download** — One-click repository archive downloads
- **Clean Styling** — Dark, minimal design that doesn't clash with git hosting UIs
- **Zero Configuration** — Install and go—no setup required
- **Persistent State** — Remember your clone method preference

---

## Installation 🛠️

1. Open Chrome and navigate to `chrome://extensions/`
2. Toggle **Developer mode** (top-right corner)
3. Click **Load unpacked**
4. Select the `git-downloader` folder
5. The extension icon appears in your toolbar—pin it for quick access

---

## Usage 📚

1. **Navigate** to any GitHub, GitLab, or Bitbucket repository
2. **Locate** the big green download button (you can't miss it)
3. **Click** to reveal options:
   - **Download ZIP** — Downloads the repo as a `.zip` file
   - **Clone HTTPS** — Copies the HTTPS clone URL to clipboard
   - **Clone SSH** — Copies the SSH clone URL to clipboard
4. Done. No additional steps needed.

---

## Project Structure 🌐

```
git-downloader/
├── manifest.json       # Manifest V3 configuration
├── content.js          # Content script for button injection
├── styles.css          # Extension styling
├── popup.html          # Popup UI
├── popup.js            # Popup logic
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

---

## How It Works ⚙️

1. **Detects** when you're on a GitHub, GitLab, or Bitbucket repo page
2. **Injects** a prominent green download button into the page DOM
3. **Listens** for clicks on the button
4. **Provides** options to download as `.zip` or copy clone URLs
5. **Handles** the download/copy action seamlessly

All processing happens locally—no data is sent anywhere.

---

## Development 📝

To modify or extend the extension:

1. Clone or download this folder
2. Make your changes to the source files
3. Go to `chrome://extensions/`
4. Click the **refresh icon** on the Big Green Download Button entry
5. Your changes take effect immediately

### File Breakdown

- **manifest.json** — Declares permissions, content scripts, and browser action
- **content.js** — Injects the button and handles user interactions
- **styles.css** — Button and popup styling
- **popup.js** — Handles popup interactions (if applicable)

---

## Troubleshooting 🔧

| Issue | Solution |
|-------|----------|
| Button doesn't appear | Refresh the page or reload the extension at `chrome://extensions/` |
| Clone URL doesn't copy | Check if you have clipboard permissions enabled |
| Download fails | Verify your browser's download settings allow ZIP files |
| Extension icon missing | Pin the extension to your toolbar via `chrome://extensions/` |

---

## Contributing

Bug reports and pull requests welcome! For major changes, please open an issue first to discuss what you'd like to implement.

---

## License

MIT License — See [LICENSE](LICENSE) file for details.

---

**Made for developers who appreciate visual excess.** 🎨