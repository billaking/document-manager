# 📦 Document Manager - Installation Instructions

> **Complete guide to installing Document Manager for Obsidian**

---

## 📋 Table of Contents

1. [Requirements](#requirements)
2. [Installation Methods](#installation-methods)
   - [Community Plugin (Recommended)](#method-1-community-plugins-recommended)
   - [Manual Installation](#method-2-manual-installation)
   - [BRAT Plugin](#method-3-brat-plugin-beta)
3. [First Launch](#first-launch)
4. [Updating the Plugin](#updating-the-plugin)
5. [Uninstalling](#uninstalling)
6. [Troubleshooting](#troubleshooting)

---

## 📋 Requirements

### System Requirements
- **Obsidian:** Version 1.0.0 or higher
- **Operating System:** Windows, macOS, Linux, iOS, or Android
- **Storage:** ~1 MB for the plugin (thumbnail cache varies)

### Recommended
- Obsidian 1.4.0+ for best compatibility
- 100+ MB free storage for thumbnail caching
- Modern browser engine (for mobile)

---

## 📥 Installation Methods

### Method 1: Community Plugins (Recommended)

The easiest way to install Document Manager.

#### Steps

1. **Open Obsidian Settings**
   - Click the gear icon ⚙️ in the lower-left corner
   - Or press `Ctrl/Cmd + ,`

2. **Navigate to Community Plugins**
   - Click "Community plugins" in the left sidebar
   - If prompted, click "Turn on community plugins"

3. **Browse Plugins**
   - Click the "Browse" button
   - Search for "Document Manager"

4. **Install**
   - Click on "Document Manager" in the search results
   - Click the "Install" button
   - Wait for installation to complete

5. **Enable the Plugin**
   - Return to the Community plugins page
   - Find "Document Manager" in the installed plugins list
   - Toggle the switch to enable it

6. **Verify Installation**
   - Look for the 📚 icon in the left ribbon
   - Or press `Ctrl/Cmd + P` and search "Document Manager"

---

### Method 2: Manual Installation

For users who want to install from source or can't access community plugins.

#### Download Files

Download these three files from the latest release:
- `main.js`
- `manifest.json`
- `styles.css`

#### Installation Steps

1. **Locate Your Vault**
   - Find your Obsidian vault folder on your computer
   - The vault is the folder containing your notes

2. **Navigate to Plugins Folder**
   ```
   YourVault/
   └── .obsidian/
       └── plugins/
   ```
   - If the `plugins` folder doesn't exist, create it

3. **Create Plugin Folder**
   ```
   YourVault/
   └── .obsidian/
       └── plugins/
           └── document-manager/    ← Create this folder
   ```

4. **Copy Files**
   Copy the downloaded files into the `document-manager` folder:
   ```
   document-manager/
   ├── main.js
   ├── manifest.json
   └── styles.css
   ```

5. **Restart Obsidian**
   - Close Obsidian completely
   - Reopen Obsidian

6. **Enable the Plugin**
   - Open Settings → Community plugins
   - Find "Document Manager" in the list
   - Toggle the switch to enable it

#### Quick Terminal Commands (macOS/Linux)

```bash
# Navigate to plugins folder
cd "path/to/your/vault/.obsidian/plugins"

# Create plugin directory
mkdir -p document-manager

# Copy files (adjust source path)
cp ~/Downloads/main.js document-manager/
cp ~/Downloads/manifest.json document-manager/
cp ~/Downloads/styles.css document-manager/
```

#### Quick Commands (Windows PowerShell)

```powershell
# Navigate to plugins folder
cd "C:\path\to\your\vault\.obsidian\plugins"

# Create plugin directory
mkdir document-manager

# Copy files (adjust source path)
copy "$env:USERPROFILE\Downloads\main.js" document-manager\
copy "$env:USERPROFILE\Downloads\manifest.json" document-manager\
copy "$env:USERPROFILE\Downloads\styles.css" document-manager\
```

---

### Method 3: BRAT Plugin (Beta)

For installing beta versions or unreleased features.

#### Prerequisites
- Install the "BRAT" plugin from Community plugins

#### Steps

1. **Open BRAT Settings**
   - Settings → Community plugins → BRAT → Options

2. **Add Beta Plugin**
   - Click "Add Beta plugin"
   - Enter the GitHub repository URL:
     ```
     https://github.com/billaking/document-manager
     ```

3. **Install**
   - Click "Add Plugin"
   - BRAT will download and install the latest version

4. **Enable**
   - Enable Document Manager in Community plugins

---

## 🚀 First Launch

### Initial Setup

1. **Open Document Manager**
   - Click the 📚 ribbon icon, or
   - Press `Ctrl/Cmd + P` → "Open Document Manager"

2. **Wait for Indexing**
   - Document Manager will scan your vault
   - This may take a moment for large vaults

3. **Explore Your Documents**
   - Browse your files in Grid, List, or Table view
   - Use the sidebar to filter and search

### Recommended First Steps

1. **Configure Settings**
   - Go to Settings → Document Manager
   - Set your preferred default view
   - Configure include/exclude folders

2. **Set Up Categories**
   - In Settings, customize your categories
   - Match them to your organizational needs

3. **Create a Covers Folder**
   - Create a folder named `Covers` in your vault root
   - Store cover images there for easy access

4. **Add Metadata to Documents**
   - Add frontmatter to your important documents:
     ```yaml
     ---
     category: Books
     rating: 5
     tags:
       - favorite
     ---
     ```

---

## 🔄 Updating the Plugin

### Community Plugin Updates

1. Open Settings → Community plugins
2. Click "Check for updates"
3. If an update is available, click "Update"
4. Restart Obsidian (recommended)

### Manual Update

1. Download the latest release files
2. Replace files in `.obsidian/plugins/document-manager/`
3. Restart Obsidian

### BRAT Updates

1. Open Settings → BRAT
2. Click "Check for updates"
3. Update Document Manager if available

---

## 🗑️ Uninstalling

### Method 1: Through Obsidian

1. Open Settings → Community plugins
2. Find "Document Manager"
3. Click the ❌ or trash icon to uninstall
4. Restart Obsidian

### Method 2: Manual Removal

1. Close Obsidian
2. Navigate to `.obsidian/plugins/`
3. Delete the `document-manager` folder
4. Reopen Obsidian

### Cleaning Up Data

The plugin stores settings in:
```
.obsidian/plugins/document-manager/data.json
```

This file is automatically removed during uninstall. If you reinstall later, your settings will need to be reconfigured.

---

## ❓ Troubleshooting

### Plugin Not Appearing

**Symptom:** Document Manager doesn't show in Community plugins after manual install.

**Solutions:**
1. Ensure files are in the correct folder structure
2. Check that `manifest.json` exists
3. Verify file permissions aren't restricted
4. Completely restart Obsidian (not just reload)

### "Plugin Failed to Load" Error

**Symptom:** Error message when enabling the plugin.

**Solutions:**
1. Re-download all three files
2. Ensure no file corruption during download
3. Check Obsidian version meets requirements (1.0.0+)
4. Check Developer Console (Ctrl+Shift+I) for errors

### Ribbon Icon Missing

**Symptom:** The 📚 icon doesn't appear in the ribbon.

**Solutions:**
1. Right-click the ribbon → check "Document Manager"
2. Restart Obsidian
3. Disable and re-enable the plugin

### Mobile Installation Issues

**iOS:**
1. Use iCloud or file manager to access vault
2. Navigate to `.obsidian/plugins/`
3. Create folder and copy files
4. Relaunch Obsidian app

**Android:**
1. Use file manager to access vault storage
2. Navigate to `.obsidian/plugins/`
3. Create folder and copy files
4. Force close and reopen Obsidian

### Permission Denied Errors

**Solutions:**
1. Check file/folder permissions
2. Don't install to protected system folders
3. Run Obsidian with appropriate permissions

---

## 📁 File Structure Reference

After successful installation:

```
YourVault/
├── .obsidian/
│   └── plugins/
│       └── document-manager/
│           ├── data.json       (created after first run)
│           ├── main.js         (required)
│           ├── manifest.json   (required)
│           └── styles.css      (required)
├── Covers/                     (optional, for cover images)
│   ├── book1.jpg
│   └── book2.png
└── Your Notes...
```

---

## 🔗 Resources

- **User Guide:** [USERGUIDE.md](USERGUIDE.md)
- **Developer Guide:** [DEVELOPER.md](DEVELOPER.md)
- **Changelog:** [CHANGELOG.md](CHANGELOG.md)
- **GitHub Repository:** [github.com/billaking/document-manager](https://github.com/billaking/document-manager)
- **Report Issues:** GitHub Issues page

---

## 📞 Support

Need help?

- 📖 Check the [User Guide](USERGUIDE.md)
- 🐛 Report bugs on GitHub Issues
- 💬 Join discussions on GitHub

---

*Document Manager - Bringing visual organization to Obsidian* 📚
