// Список проектов. Чтобы добавить новый, скопируй блок и поменяй поля,
// а тексты с тем же id допиши в translations.js (раздел p) на всех языках.
//
// repo    имя репозитория на GitHub
// needs   что должно стоять: git, node, python
// install что выполнить после скачивания (внутри папки проекта)
// run     чем запускать; в следующий раз нужна только эта команда
// install и run можно задать строкой или отдельно: { win: "...", unix: "..." }
// hidden  true прячет проект со страницы, удалять ничего не надо
// shot    скриншот; без него проект попадает в список скриптов
const PROJECTS = [
  { id: "klar", title: "KlarDeutsch", repo: "klar-deutsch", stack: "React, TypeScript, Vite", needs: ["git", "node"],
    install: "npm install", run: "npm run dev -- --open", shot: "static/shots/klar.jpg" },
  { id: "rock", title: "Rock", repo: "rock", stack: "React, Vite, Stockfish", needs: ["git", "node"],
    install: "npm install", run: "npm start", url: "http://localhost:3100", shot: "static/shots/rock.jpg" },
  { id: "backrow", title: "Back Row", repo: "back-row", stack: "Node.js, JavaScript, WebSocket", needs: ["git", "node"],
    install: "npm install", run: "npm start", url: "http://localhost:3000", shot: "static/shots/back-row.jpg" },
  { id: "signal", title: "Crypto Signal", repo: "crypto-signal-dashboard", stack: "React, Vite", needs: ["git", "node"],
    install: "npm install", run: "npm start", url: "http://localhost:3200", shot: "static/shots/signal.jpg" },
  { id: "sora", hidden: true, title: "SORA", repo: "sora-trade", stack: "Node.js, JavaScript", needs: ["git", "node"],
    run: "node server.mjs", url: "http://127.0.0.1:4173", shot: "static/shots/sora.jpg" },
  { id: "mini", hidden: true, title: "Mini-Games", repo: "next-js-casino", stack: "Next.js, React", needs: ["git", "node"],
    install: "npm install", run: "npm run dev", url: "http://localhost:3000", shot: "static/shots/mini-games.jpg" },
  { id: "nona", title: "Nona", repo: "nona", stack: "React, Vite", needs: ["git", "node"],
    install: "npm install", run: "npm start", url: "http://localhost:3000", shot: "static/shots/nona.jpg" },

  { id: "gen", hidden: true, title: "TgBot Generator", repo: "Easy-TgBot-Generator", stack: "Python, aiogram", needs: ["git", "python"],
    run: { win: "py main.py", unix: "python3 main.py" }, once: true },
  { id: "match", hidden: true, title: "Match Me Bot", repo: "MatchMeTgBot", stack: "Python, aiogram, MongoDB", needs: ["git", "python"],
    install: { win: "py -3.12 -m venv venv && venv\\Scripts\\pip install -r requirements.txt",
               unix: "python3.12 -m venv venv && venv/bin/pip install -r requirements.txt" },
    run: { win: "venv\\Scripts\\python main.py", unix: "venv/bin/python main.py" }, manual: true },
  { id: "pass", hidden: true, title: "Password Generator", repo: "PasswordGenerator", stack: "Python", needs: ["git", "python"],
    run: "py main.py", winOnly: true }
].filter(p => !p.hidden);

// Программы, которые ставятся один раз
const TOOLS = {
  git:    { name: "Git",     win: "winget install -e --id Git.Git",            unix: "xcode-select --install", site: "https://git-scm.com/downloads" },
  node:   { name: "Node.js", win: "winget install -e --id OpenJS.NodeJS.LTS",  unix: "brew install node",      site: "https://nodejs.org/en/download" },
  python: { name: "Python",  win: "winget install -e --id Python.Python.3.12", unix: "brew install python@3.12", site: "https://www.python.org/downloads/" }
};
