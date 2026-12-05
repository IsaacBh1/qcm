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
      install.sh    creates the "qcm" command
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
