# QCM Notebook

Plain HTML, CSS and JavaScript. No server, no build step, works offline.

## Files
    qcm/
      index.html    the page
      style.css     notebook paper design
      app.js        file reading, quiz, correction
      sample.json   example question file
      install.sh    creates the "qcm" command
      fonts/        Kalam and Caveat handwriting fonts

## Install (Linux)
    unzip qcm.zip
    cd qcm
    bash install.sh
    qcm

If the terminal says "qcm: command not found":

    echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
    source ~/.bashrc

zsh users: use ~/.zshrc instead.

To update after editing the code, run `bash install.sh` again.
To uninstall: `rm -r ~/qcm-app ~/.local/bin/qcm`

## JSON format
    {
      "title": "optional title",
      "questions": [
        { "id": 1, "question": "...", "type": "single",
          "options": [ { "1": "first" }, { "2": "second" } ] },
        { "id": 2, "question": "...", "type": "multiple",
          "options": [ { "1": "a" }, { "2": "b" }, { "3": "c" } ] }
      ],
      "answers": [
        { "id": 1, "answers": ["2"] },
        { "id": 2, "answers": ["1", "3"] }
      ]
    }

Rules:
- every question has a unique "id" and a matching entry in "answers"
- "type" is "single" or "multiple"
- "answers" holds option numbers; "single" has exactly one
- a "multiple" question is right only if you tick all the correct options and no others
- the mark is out of 20
