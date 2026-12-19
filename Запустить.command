#!/bin/zsh
set -e
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if [[ -f package.json ]]; then
    if ! command -v npm >/dev/null; then
        print -u2 'Для запуска исходного проекта установите Node.js и npm.'
        exit 1
    fi
    [[ -d node_modules ]] || npm ci
    npm run build
    cd dist
fi

if ! command -v python3 >/dev/null; then
    print -u2 'Для запуска нужен Python 3.'
    exit 1
fi

for game_port in {8765..8775}; do
    url="http://127.0.0.1:$game_port/"
    if curl -fsS --noproxy '*' --max-time 1 "$url" 2>/dev/null | cmp -s index.html -; then
        [[ "${1:-}" == --no-browser ]] || open "$url"
        exit 0
    fi
    if ! lsof -nP -iTCP:$game_port -sTCP:LISTEN >/dev/null 2>&1; then
        break
    fi
done

serve_game='
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
SimpleHTTPRequestHandler.protocol_version = "HTTP/1.1"
ThreadingHTTPServer.request_queue_size = 64
ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), SimpleHTTPRequestHandler).serve_forever()
'
echo "Беспокойный Сурикат — $url"
if [[ "${1:-}" == --no-browser ]]; then
    exec python3 -c "$serve_game" "$game_port"
fi

python3 -c "$serve_game" "$game_port" &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
    if curl -fsS --noproxy '*' --max-time 1 "$url" 2>/dev/null | cmp -s index.html -; then
        open "$url"
        wait "$server_pid"
        exit 0
    fi
    kill -0 "$server_pid" 2>/dev/null || exit 1
    sleep 0.1
done
print -u2 'Локальный сервер не успел запуститься.'
exit 1
