# QCM Notebook

A lightweight, offline QCM (multiple-choice quiz) app with a notebook-style interface.  
Plain HTML, CSS, and JavaScript — no server, no build step.

**Live app:** https://isaacbh1.github.io/qcm/

## Screenshots

<p align="center">
  <img src="screenshots/1.png" alt="QCM Notebook screenshot 1" width="900">
</p>

<p align="center">
  <img src="screenshots/2.png" alt="QCM Notebook screenshot 2" width="900">
</p>

<p align="center">
  <img src="screenshots/3.png" alt="QCM Notebook screenshot 3" width="900">
</p>

## Features

- Works fully offline
- Loads questions from a JSON file
- Supports single-choice and multiple-choice questions
- Instant correction with a mark out of 20
- Clean handwritten notebook look

## Files

    qcm/
      index.html    the page
      style.css     notebook paper design
      app.js        file reading, quiz, correction
      sample.json   example question file
      icon.png      browser tab icon
      install.sh    creates the "qcm" command (Linux)
      fonts/        Kalam and Caveat handwriting fonts
      screenshots/  app screenshots

## Install (Linux)

    unzip qcm.zip
    cd qcm
    bash install.sh
    qcm

If the terminal says `qcm: command not found`:

    echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
    source ~/.bashrc

zsh users: use `~/.zshrc` instead.

To update after editing the code, run `bash install.sh` again.  
To uninstall: `rm -r ~/qcm-app ~/.local/bin/qcm`

## Install (Windows)

Windows does not need the Linux installer. You can use the app online or run it offline.

### Use the online app

Open <https://isaacbh1.github.io/qcm/> in Edge, Chrome, or Firefox.

### Run it offline

1. On GitHub, click **Code → Download ZIP**, then extract the ZIP.
2. Open the extracted folder and double-click `index.html`.
3. If Windows asks which app to use, choose Edge, Chrome, or Firefox.
4. Optional: create a desktop shortcut. On Windows 11: right-click `index.html` → **Show more options** → **Send to** → **Desktop (create shortcut)**. On Windows 10: right-click `index.html` → **Send to** → **Desktop (create shortcut)**.

Keep `index.html`, `style.css`, `app.js`, `icon.png`, and the `fonts` folder together. Do not run `install.sh` on Windows — `install.sh` and the `qcm` command are Linux-only.

To update, download the latest ZIP and replace the old files. Timer and answer progress are kept in the browser's local storage; clearing site data resets them.

## JSON format

```json
{
  "title": "optional title",
  "questions": [
    {
      "id": 1,
      "question": "...",
      "type": "single",
      "options": [{ "1": "first" }, { "2": "second" }]
    },
    {
      "id": 2,
      "question": "...",
      "type": "multiple",
      "options": [{ "1": "a" }, { "2": "b" }, { "3": "c" }]
    }
  ],
  "answers": [
    { "id": 1, "answers": ["2"] },
    { "id": 2, "answers": ["1", "3"] }
  ]
}
```

Rules:

- Every question has a unique `id` and a matching entry in `answers`
- `type` is `single` or `multiple`
- `answers` holds option numbers; `single` has exactly one
- A `multiple` question is right only if you tick all the correct options and no others
- The mark is out of 20
