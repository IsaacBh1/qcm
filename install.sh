#!/usr/bin/env bash
# Installs the app in ~/qcm-app and creates the "qcm" command.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP="$HOME/qcm-app"
BIN="$HOME/.local/bin"

mkdir -p "$APP" "$BIN"
if [ "$SRC" != "$APP" ]; then
  cp -r "$SRC/index.html" "$SRC/style.css" "$SRC/app.js" "$SRC/sample.json" "$SRC/icon.png" "$SRC/fonts" "$APP/"
fi

cat > "$BIN/qcm" <<'LAUNCHER'
#!/usr/bin/env bash
# Opens the QCM app in the default browser.
xdg-open "$HOME/qcm-app/index.html" >/dev/null 2>&1 &
LAUNCHER
chmod +x "$BIN/qcm"

echo "Installed. App folder: $APP"
case ":$PATH:" in
  *":$BIN:"*) echo "Type: qcm" ;;
  *) echo "Add the command to your PATH, then type qcm:"
     echo "  echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.bashrc && source ~/.bashrc" ;;
esac
