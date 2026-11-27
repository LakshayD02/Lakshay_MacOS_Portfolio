"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"

interface TerminalProps {
  isDarkMode?: boolean
}

type TerminalTheme = "green" | "amber" | "cyan" | "classic" | "dracula"

interface OutputLine {
  text: string
  type?: "normal" | "prompt" | "info" | "error" | "success" | "heading" | "accent"
}

interface FSNode {
  type: "dir" | "file"
  content?: string
  children?: Record<string, FSNode>
}

const THEME_STYLES: Record<
  TerminalTheme,
  { bg: string; text: string; prompt: string; accent: string; caret: string }
> = {
  green: {
    bg: "bg-[#0a0e0a]",
    text: "text-green-400",
    prompt: "text-emerald-300",
    accent: "text-lime-300",
    caret: "caret-green-400",
  },
  amber: {
    bg: "bg-[#120e08]",
    text: "text-amber-400",
    prompt: "text-yellow-300",
    accent: "text-orange-300",
    caret: "caret-amber-400",
  },
  cyan: {
    bg: "bg-[#081018]",
    text: "text-cyan-300",
    prompt: "text-sky-400",
    accent: "text-teal-300",
    caret: "caret-cyan-300",
  },
  classic: {
    bg: "bg-[#141416]",
    text: "text-gray-200",
    prompt: "text-blue-400",
    accent: "text-purple-400",
    caret: "caret-white",
  },
  dracula: {
    bg: "bg-[#1e1f29]",
    text: "text-[#f8f8f2]",
    prompt: "text-[#50fa7b]",
    accent: "text-[#bd93f9]",
    caret: "caret-[#ff79c6]",
  },
}

const INITIAL_FS: FSNode = {
  type: "dir",
  children: {
    "README.md": {
      type: "file",
      content: `# Lakshay Dhoundiyal - macOS Portfolio\nFull Stack Developer & Cyber Security Researcher\n\nExplore directories using 'cd', 'ls', and 'cat'.\nType 'help' for all available commands.`,
    },
    ".zshrc": {
      type: "file",
      content: `export USER="lakshay"\nexport SHELL="/bin/zsh"\nexport LANG="en_US.UTF-8"\nalias ll="ls -la"\nalias gs="git status"`,
    },
    Documents: {
      type: "dir",
      children: {
        "resume.txt": {
          type: "file",
          content: `Lakshay Dhoundiyal\nM.Sc. Informatics (IIC, UDSC, Delhi) | B.Sc. (Hons) Electronics (DU)\n4+ years experience in Full Stack Dev & Cybersecurity.\nEmail: lakshaydhoundiyal0@gmail.com`,
        },
        "bio.txt": {
          type: "file",
          content: `Passionate about building secure, scalable web applications and conducting ethical hacking & red-team research.`,
        },
      },
    },
    Projects: {
      type: "dir",
      children: {
        "portfolio-os.txt": {
          type: "file",
          content: `macOS Sequoia Portfolio\nStack: Next.js 15, React 19, TypeScript, Tailwind CSS\nFeatures: Draggable windows, Safari live search, Notes, Terminal, Snake.`,
        },
        "cybersec-suite.txt": {
          type: "file",
          content: `Security & Pentesting Toolkit\nTools: NMap, BurpSuite, Metasploit, Wireshark, SQLMap, Python automation.`,
        },
      },
    },
    Certifications: {
      type: "dir",
      children: {
        "certs.txt": {
          type: "file",
          content: `1. Training & Diploma in Ethical Hacking (90%)\n2. Advance Certification in Information Security (IGNOU)\n3. India Book of Records Holder`,
        },
      },
    },
    Skills: {
      type: "dir",
      children: {
        "stack.json": {
          type: "file",
          content: `{\n  "frontend": ["React", "Next.js", "Angular", "Vue", "TypeScript", "Tailwind"],\n  "backend": ["Node.js", "Express", "Python", "Golang", "PostgreSQL", "MongoDB"],\n  "security": ["Kali Linux", "BurpSuite", "NMap", "Metasploit", "Wireshark"]\n}`,
        },
      },
    },
    Achievements: {
      type: "dir",
      children: {
        "records.txt": {
          type: "file",
          content: `India Book of Records: Maximum Virtual & Remote Internships Completed\n4300+ Competitive Programming Problems Solved\n23k+ Professional Network`,
        },
      },
    },
  },
}

const FORTUNES = [
  '"Security is a process, not a product." — Bruce Schneier',
  '"Premature optimization is the root of all evil." — Donald Knuth',
  '"Talk is cheap. Show me the code." — Linus Torvalds',
  '"The best way to predict the future is to invent it." — Alan Kay',
  '"Simplicity is prerequisite for reliability." — Edsger W. Dijkstra',
]

const ALL_COMMANDS = [
  "help",
  "clear",
  "echo",
  "date",
  "ls",
  "cd",
  "pwd",
  "cat",
  "mkdir",
  "touch",
  "rm",
  "tree",
  "grep",
  "wc",
  "head",
  "tail",
  "whoami",
  "id",
  "hostname",
  "uname",
  "uptime",
  "env",
  "history",
  "neofetch",
  "ping",
  "curl",
  "ifconfig",
  "calc",
  "theme",
  "fortune",
  "cowsay",
  "open",
  "sudo",
  "about",
  "skills",
  "services",
  "education",
  "experience",
  "achievements",
  "contact",
  "links",
  "connect",
]

export default function Terminal({ isDarkMode = true }: TerminalProps) {
  const [input, setInput] = useState("")
  const [history, setHistory] = useState<OutputLine[]>([])
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [cwd, setCwd] = useState<string[]>([])
  const [fs, setFs] = useState<FSNode>(() => JSON.parse(JSON.stringify(INITIAL_FS)))
  const [theme, setTheme] = useState<TerminalTheme>("green")
  const [startTime] = useState<number>(() => Date.now())

  const inputRef = useRef<HTMLInputElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const activeTheme = THEME_STYLES[theme]
  const cwdPath = cwd.length === 0 ? "~" : `~/${cwd.join("/")}`

  useEffect(() => {
    const handleClick = () => inputRef.current?.focus()
    const terminal = terminalRef.current
    if (terminal) {
      terminal.addEventListener("click", handleClick)
      setHistory([
        { text: `Last login: ${new Date().toLocaleString()} on ttys001`, type: "info" },
        { text: "Welcome to Lakshay's macOS zsh Terminal (v2.0)", type: "heading" },
        { text: "Type 'help' for commands, 'neofetch' for system info, or press Tab to autocomplete.", type: "normal" },
        { text: "" },
      ])
    }
    return () => {
      terminal?.removeEventListener("click", handleClick)
    }
  }, [])

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [history])

  const getDirNode = (pathParts: string[], root: FSNode = fs): FSNode | null => {
    let curr: FSNode = root
    for (const part of pathParts) {
      if (!curr.children || !curr.children[part]) return null
      curr = curr.children[part]
    }
    return curr
  }

  const resolvePath = (target: string): string[] | null => {
    if (!target || target === "~") return []
    const parts = target.startsWith("~/") ? target.slice(2).split("/") : [...cwd, ...target.split("/")]
    const resolved: string[] = []
    for (const p of parts) {
      if (!p || p === ".") continue
      if (p === "..") {
        resolved.pop()
      } else {
        resolved.push(p)
      }
    }
    return resolved
  }

  const pushLines = (lines: (string | OutputLine)[]) => {
    const normalized: OutputLine[] = lines.map((l) => (typeof l === "string" ? { text: l, type: "normal" } : l))
    setHistory((prev) => [...prev, ...normalized])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault()
      setHistory([])
      return
    }
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault()
      pushLines([{ text: `lakshay@macbook-pro ${cwdPath} % ${input}^C`, type: "prompt" }])
      setInput("")
      return
    }
    if (e.key === "Tab") {
      e.preventDefault()
      const parts = input.split(" ")
      if (parts.length === 1) {
        const match = ALL_COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()))
        if (match) setInput(match + " ")
      } else {
        const prefix = parts[parts.length - 1]
        const dir = getDirNode(cwd)
        if (dir?.children) {
          const match = Object.keys(dir.children).find((name) =>
            name.toLowerCase().startsWith(prefix.toLowerCase())
          )
          if (match) {
            parts[parts.length - 1] = match
            setInput(parts.join(" "))
          }
        }
      }
      return
    }
    if (e.key === "Enter") {
      if (input.trim()) {
        executeCommand(input)
        setCommandHistory((prev) => [...prev, input])
        setHistoryIndex(-1)
        setInput("")
      } else {
        pushLines([{ text: `lakshay@macbook-pro ${cwdPath} % `, type: "prompt" }])
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      navigateHistory(-1)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      navigateHistory(1)
    }
  }

  const navigateHistory = (direction: number) => {
    if (commandHistory.length === 0) return
    const newIndex = historyIndex + direction
    if (newIndex >= commandHistory.length) {
      setHistoryIndex(-1)
      setInput("")
    } else if (newIndex >= 0) {
      setHistoryIndex(newIndex)
      setInput(commandHistory[commandHistory.length - 1 - newIndex])
    }
  }

  const buildTreeLines = (node: FSNode, prefix = ""): string[] => {
    if (!node.children) return []
    const entries = Object.entries(node.children)
    const lines: string[] = []
    entries.forEach(([name, child], idx) => {
      const isLast = idx === entries.length - 1
      const connector = isLast ? "└── " : "├── "
      lines.push(`${prefix}${connector}${name}${child.type === "dir" ? "/" : ""}`)
      if (child.type === "dir") {
        lines.push(...buildTreeLines(child, prefix + (isLast ? "    " : "│   ")))
      }
    })
    return lines
  }

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim()
    const parts = trimmed.split(/\s+/)
    const mainCommand = parts[0].toLowerCase()
    const args = parts.slice(1)

    pushLines([{ text: `lakshay@macbook-pro ${cwdPath} % ${cmd}`, type: "prompt" }, ""])

    switch (mainCommand) {
      case "help":
        pushLines([
          { text: "macOS Portfolio Terminal — Available Commands", type: "heading" },
          "",
          { text: "  Portfolio:", type: "accent" },
          "    about, skills, services, education, experience, achievements, contact, links, connect",
          "",
          { text: "  Filesystem & Files:", type: "accent" },
          "    ls [-la], cd <dir>, pwd, cat <file>, tree, mkdir <dir>, touch <file>, rm <name>",
          "    grep <word> <file>, head <file>, tail <file>, wc <file>",
          "",
          { text: "  System & Utilities:", type: "accent" },
          "    neofetch, uname, uptime, whoami, id, hostname, env, history, date, clear",
          "    calc <expr>, ping <host>, curl <url>, ifconfig, open <target>",
          "",
          { text: "  Customization & Fun:", type: "accent" },
          "    theme [green|amber|cyan|classic|dracula], fortune, cowsay <msg>, echo <text>, sudo",
          "",
          { text: "  Shortcuts: Tab (autocomplete) · ↑/↓ (history) · Ctrl+L (clear) · Ctrl+C (cancel)", type: "info" },
          "",
        ])
        break

      case "clear":
        setHistory([])
        break

      case "echo":
        pushLines([args.join(" "), ""])
        break

      case "date":
        pushLines([new Date().toString(), ""])
        break

      case "pwd":
        pushLines([`/Users/lakshay${cwd.length ? "/" + cwd.join("/") : ""}`, ""])
        break

      case "whoami":
        pushLines(["lakshay", ""])
        break

      case "hostname":
        pushLines(["Lakshays-MacBook-Pro.local", ""])
        break

      case "id":
        pushLines(["uid=501(lakshay) gid=20(staff) groups=20(staff),12(everyone),80(admin)", ""])
        break

      case "uname":
        pushLines([
          args[0] === "-a"
            ? "Darwin Lakshays-MacBook-Pro.local 24.2.0 Darwin Kernel Version 24.2.0: arm64"
            : "Darwin",
          "",
        ])
        break

      case "uptime": {
        const secs = Math.floor((Date.now() - startTime) / 1000)
        const mins = Math.floor(secs / 60)
        pushLines([`${new Date().toLocaleTimeString()} up ${mins} mins ${secs % 60} secs, 1 user, load averages: 1.42 1.38 1.29`, ""])
        break
      }

      case "env":
        pushLines([
          "USER=lakshay",
          "HOME=/Users/lakshay",
          "SHELL=/bin/zsh",
          `PWD=/Users/lakshay${cwd.length ? "/" + cwd.join("/") : ""}`,
          `TERM_THEME=${theme}`,
          "LANG=en_US.UTF-8",
          "",
        ])
        break

      case "history":
        if (commandHistory.length === 0) {
          pushLines(["No commands in history yet.", ""])
        } else {
          pushLines([...commandHistory.map((c, i) => `  ${String(i + 1).padStart(3, " ")}  ${c}`), ""])
        }
        break

      case "ls": {
        const showHidden = args.includes("-a") || args.includes("-la") || args.includes("-al")
        const longFormat = args.includes("-l") || args.includes("-la") || args.includes("-al")
        const targetArg = args.find((a) => !a.startsWith("-"))
        const targetPath = targetArg ? resolvePath(targetArg) : cwd
        const node = targetPath ? getDirNode(targetPath) : null

        if (!node || node.type !== "dir" || !node.children) {
          pushLines([{ text: `ls: ${targetArg || "."}: No such directory`, type: "error" }, ""])
          break
        }
        const entries = Object.entries(node.children).filter(([name]) => showHidden || !name.startsWith("."))
        if (entries.length === 0) {
          pushLines(["(empty directory)", ""])
          break
        }
        if (longFormat) {
          pushLines([
            `total ${entries.length * 8}`,
            ...entries.map(([name, child]) => {
              const perms = child.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--"
              const size = child.type === "dir" ? 128 : (child.content?.length || 0)
              return {
                text: `${perms}  lakshay  staff  ${String(size).padStart(5, " ")}  ${name}${child.type === "dir" ? "/" : ""}`,
                type: child.type === "dir" ? ("accent" as const) : ("normal" as const),
              }
            }),
            "",
          ])
        } else {
          pushLines([
            entries
              .map(([name, child]) => `${name}${child.type === "dir" ? "/" : ""}`)
              .join("    "),
            "",
          ])
        }
        break
      }

      case "cd": {
        const target = args[0] || "~"
        const nextPath = resolvePath(target)
        const node = nextPath ? getDirNode(nextPath) : null
        if (!node || node.type !== "dir") {
          pushLines([{ text: `cd: no such directory: ${target}`, type: "error" }, ""])
        } else {
          setCwd(nextPath!)
        }
        break
      }

      case "cat": {
        if (!args[0]) {
          pushLines([{ text: "usage: cat <filename>", type: "error" }, ""])
          break
        }
        const path = resolvePath(args[0])
        const node = path ? getDirNode(path) : null
        if (!node) {
          pushLines([{ text: `cat: ${args[0]}: No such file or directory`, type: "error" }, ""])
        } else if (node.type === "dir") {
          pushLines([{ text: `cat: ${args[0]}: Is a directory`, type: "error" }, ""])
        } else {
          pushLines([...(node.content || "").split("\n"), ""])
        }
        break
      }

      case "head":
      case "tail":
      case "wc": {
        if (!args[0]) {
          pushLines([{ text: `usage: ${mainCommand} <filename>`, type: "error" }, ""])
          break
        }
        const path = resolvePath(args[0])
        const node = path ? getDirNode(path) : null
        if (!node || node.type !== "file") {
          pushLines([{ text: `${mainCommand}: ${args[0]}: No such file`, type: "error" }, ""])
          break
        }
        const content = node.content || ""
        const lines = content.split("\n")
        if (mainCommand === "head") {
          pushLines([...lines.slice(0, 5), ""])
        } else if (mainCommand === "tail") {
          pushLines([...lines.slice(-5), ""])
        } else {
          const words = content.trim() ? content.trim().split(/\s+/).length : 0
          pushLines([`  ${lines.length} lines  ${words} words  ${content.length} chars  ${args[0]}`, ""])
        }
        break
      }

      case "grep": {
        if (args.length < 2) {
          pushLines([{ text: "usage: grep <pattern> <filename>", type: "error" }, ""])
          break
        }
        const [pattern, fileArg] = args
        const path = resolvePath(fileArg)
        const node = path ? getDirNode(path) : null
        if (!node || node.type !== "file") {
          pushLines([{ text: `grep: ${fileArg}: No such file`, type: "error" }, ""])
          break
        }
        const matches = (node.content || "")
          .split("\n")
          .filter((line) => line.toLowerCase().includes(pattern.toLowerCase()))
        pushLines(matches.length ? [...matches, ""] : [{ text: "(no matches found)", type: "info" }, ""])
        break
      }

      case "tree": {
        const node = getDirNode(cwd)
        if (!node) break
        pushLines([{ text: cwdPath, type: "accent" }, ...buildTreeLines(node), ""])
        break
      }

      case "mkdir":
      case "touch": {
        const name = args[0]
        if (!name || name.includes("/")) {
          pushLines([{ text: `usage: ${mainCommand} <name>`, type: "error" }, ""])
          break
        }
        const updatedFs: FSNode = JSON.parse(JSON.stringify(fs))
        const dir = getDirNode(cwd, updatedFs)
        if (dir?.children) {
          if (dir.children[name]) {
            pushLines([{ text: `${mainCommand}: ${name}: Already exists`, type: "error" }, ""])
          } else {
            dir.children[name] =
              mainCommand === "mkdir" ? { type: "dir", children: {} } : { type: "file", content: "" }
            setFs(updatedFs)
            pushLines([{ text: `Created ${mainCommand === "mkdir" ? "directory" : "file"} '${name}'`, type: "success" }, ""])
          }
        }
        break
      }

      case "rm": {
        const name = args[0]
        if (!name) {
          pushLines([{ text: "usage: rm <name>", type: "error" }, ""])
          break
        }
        const updatedFs: FSNode = JSON.parse(JSON.stringify(fs))
        const dir = getDirNode(cwd, updatedFs)
        if (dir?.children && dir.children[name]) {
          delete dir.children[name]
          setFs(updatedFs)
          pushLines([{ text: `Removed '${name}'`, type: "success" }, ""])
        } else {
          pushLines([{ text: `rm: ${name}: No such file or directory`, type: "error" }, ""])
        }
        break
      }

      case "neofetch":
        pushLines([
          { text: "                    'c.          lakshay@Lakshays-MacBook-Pro", type: "accent" },
          { text: "                 ,xNMM.          ------------------------------", type: "accent" },
          { text: "               .OMMMMo           OS: macOS Sequoia 15.2 arm64", type: "normal" },
          { text: "               OMMM0,            Host: MacBook Pro (M3 Max)", type: "normal" },
          { text: "     .;loddo:' loolloddol;.      Kernel: Darwin 24.2.0", type: "normal" },
          { text: "   cKMMMMMMMMMMNWMMMMMMMMMM0:    Shell: zsh 5.9", type: "normal" },
          { text: " .KMMMMMMMMMMMMMMMMMMMMMMMWd.    DE: Aqua / Glassmorphism", type: "normal" },
          { text: ` XMMMMMMMMMMMMMMMMMMMMMMMX.      Terminal: PortfolioTerm (${theme})`, type: "normal" },
          { text: " ;MMMMMMMMMMMMMMMMMMMMMMMM:      CPU: Apple M3 Max (16 cores)", type: "normal" },
          { text: " :MMMMMMMMMMMMMMMMMMMMMMMM:      Memory: 64 GB Unified", type: "normal" },
          { text: " .MMMMMMMMMMMMMMMMMMMMMMMMX.     Role: Full Stack & Security", type: "normal" },
          { text: "  kMMMMMMMMMMMMMMMMMMMMMMMMWd.   ", type: "normal" },
          { text: "   .XMMMMMMMMMMMMMMMMMMMMMMMMk   ", type: "normal" },
          { text: "     .XMMMMMMMMMMMMMMMMMMMMK.    ", type: "normal" },
          { text: "       kMMMMMMMMMMMMMMMMMMd      ", type: "normal" },
          { text: "        ;KMMMMMMMWXXWMMMMMk.     ", type: "normal" },
          "",
        ])
        break

      case "calc": {
        const expr = args.join(" ")
        if (!/^[0-9+\-*/().%\s]+$/.test(expr) || !expr) {
          pushLines([{ text: "usage: calc <arithmetic expression>  (e.g. calc 42 * 10)", type: "error" }, ""])
          break
        }
        try {
          const result = new Function(`"use strict"; return (${expr});`)()
          pushLines([{ text: `${expr} = ${result}`, type: "success" }, ""])
        } catch {
          pushLines([{ text: "Invalid math expression", type: "error" }, ""])
        }
        break
      }

      case "ping": {
        const host = args[0] || "lakshaydhoundiyal.cloud"
        pushLines([
          `PING ${host} (104.21.45.12): 56 data bytes`,
          `64 bytes from 104.21.45.12: icmp_seq=0 ttl=57 time=12.4 ms`,
          `64 bytes from 104.21.45.12: icmp_seq=1 ttl=57 time=11.8 ms`,
          `64 bytes from 104.21.45.12: icmp_seq=2 ttl=57 time=12.1 ms`,
          `--- ${host} ping statistics ---`,
          `3 packets transmitted, 3 packets received, 0.0% packet loss`,
          "",
        ])
        break
      }

      case "curl": {
        const target = args[0] || "https://api.lakshay.dev/profile"
        pushLines([
          `HTTP/2 200 OK`,
          `content-type: application/json`,
          `{`,
          `  "name": "Lakshay Dhoundiyal",`,
          `  "role": "Full Stack Developer & Cyber Security Researcher",`,
          `  "endpoint": "${target}",`,
          `  "status": "available_for_opportunities"`,
          `}`,
          "",
        ])
        break
      }

      case "ifconfig":
        pushLines([
          "en0: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500",
          "     inet 192.168.1.42 netmask 0xffffff00 broadcast 192.168.1.255",
          "     status: active",
          "",
        ])
        break

      case "theme": {
        const nextTheme = args[0] as TerminalTheme
        if (nextTheme && nextTheme in THEME_STYLES) {
          setTheme(nextTheme)
          pushLines([{ text: `Terminal theme switched to '${nextTheme}'.`, type: "success" }, ""])
        } else {
          pushLines([
            `Current theme: ${theme}`,
            `Available themes: ${Object.keys(THEME_STYLES).join(", ")}`,
            `Usage: theme <name>`,
            "",
          ])
        }
        break
      }

      case "fortune":
        pushLines([{ text: FORTUNES[Math.floor(Math.random() * FORTUNES.length)], type: "info" }, ""])
        break

      case "cowsay": {
        const msg = args.join(" ") || "Hire Lakshay!"
        const border = "-".repeat(msg.length + 2)
        pushLines([
          ` ${border}`,
          `< ${msg} >`,
          ` ${border}`,
          "        \\   ^__^",
          "         \\  (oo)\\_______",
          "            (__)\\       )\\/\\",
          "                ||----w |",
          "                ||     ||",
          "",
        ])
        break
      }

      case "open": {
        const map: Record<string, string> = {
          github: "https://github.com/LakshayD02",
          linkedin: "https://www.linkedin.com/in/lakshay-dhoundiyal-531b25259",
          projects: "https://lakshay-projects.vercel.app",
          blog: "https://lakshaydhoundiyal.hashnode.dev/",
          resume: "https://drive.google.com/file/d/1Z09Ibl9qgYtegQjVwaMzzfZdbHbjZNNM/view?usp=drive_link",
        }
        const key = args[0]?.toLowerCase()
        if (key && map[key]) {
          window.open(map[key], "_blank")
          pushLines([{ text: `Opening ${key} (${map[key]}) in new tab...`, type: "success" }, ""])
        } else {
          pushLines([
            "Usage: open <target>",
            `Available targets: ${Object.keys(map).join(", ")}`,
            "",
          ])
        }
        break
      }

      case "sudo":
        pushLines([
          { text: "lakshay is not in the sudoers file. This incident will be reported.", type: "error" },
          "",
        ])
        break

      case "about":
        pushLines([
          { text: "Lakshay Dhoundiyal — Full Stack Developer & Cyber Security Researcher", type: "heading" },
          "",
          "With over four years of hands-on internship and freelancing experience, I specialize",
          "in full stack development and cybersecurity.",
          "Holding a B.Sc. (Hons) Electronics and pursuing M.Sc. Informatics at Delhi University,",
          "I build scalable web applications, conduct penetration testing, and have solved 4300+",
          "competitive programming problems with a professional network of 22k+.",
          "",
        ])
        break

      case "skills":
        pushLines([
          { text: "TECHNICAL SKILLS", type: "heading" },
          "  Frontend:   React, Next.js, Angular, Vue.js, TypeScript, Tailwind CSS",
          "  Backend:    Node.js, Express, Python, Java, Golang, C/C++, PHP, SQL",
          "  Cloud/DB:   AWS, Azure, GCP, Docker, Kubernetes, PostgreSQL, MongoDB, MySQL",
          "  ML/DevOps:  PyTorch, TensorFlow, NumPy, Pandas, CI/CD, Terraform, Grafana",
          "  Security:   NMap, Kali Linux, Metasploit, BurpSuite, Wireshark, SQLMap",
          "",
        ])
        break

      case "services":
        pushLines([
          { text: "MY SERVICES", type: "heading" },
          "  • Full-Stack Web & Software Development",
          "  • Cybersecurity Audits & Penetration Testing",
          "  • Technical Content Writing & Blogging",
          "  • UI/UX Design (Figma / Canva)",
          "Type 'connect' to schedule a 1:1 session!",
          "",
        ])
        break

      case "education":
        pushLines([
          { text: "EDUCATION", type: "heading" },
          "  • M.Sc. Informatics (2024 - 2026) — IIC, UDSC, Delhi (CGPA 8.46)",
          "  • Advance Cert. in Information Security — IGNOU, Noida",
          "  • B.Sc. (Hons) Electronics (2021 - 2024) — ARSD College, DU (CGPA 8.32)",
          "  • Diploma in Ethical Hacking — Global Defensive Security (90%)",
          "  • Intermediate — Ramjas International School (93%)",
          "",
        ])
        break

      case "experience":
        pushLines([
          { text: "EXPERIENCE & ROLES", type: "heading" },
          "  • 4+ years in internships & freelancing (Full Stack & Cybersecurity)",
          "  • Placement Coordinator — The Placement Cell, IIC, UDSC",
          "  • Vice President & Technical Head — ElectroSpark ARSD",
          "  • Web Developer — IT Cell, ARSD",
          "",
        ])
        break

      case "achievements":
        pushLines([
          { text: "ACHIEVEMENTS", type: "heading" },
          "  • India Book of Records: Maximum Virtual & Remote Internships Completed",
          "  • Competitive Programming: 4300+ problems solved (codolio.com/profile/LakshayD02)",
          "  • Network: 22k+ connections & active technical blogger on Hashnode",
          "",
        ])
        break

      case "links":
      case "contact":
        pushLines([
          { text: "LINKS & CONTACT", type: "heading" },
          "  Website:   https://lakshaydhoundiyal.cloud/",
          "  Email:     lakshaydhoundiyal0@gmail.com",
          "  LinkedIn:  https://www.linkedin.com/in/lakshay-dhoundiyal-531b25259",
          "  GitHub:    https://github.com/LakshayD02",
          "  Blog:      https://lakshaydhoundiyal.hashnode.dev/",
          "  Topmate:   https://topmate.io/lakshay_dhoundiyal",
          "",
          "Tip: Run 'open github' or 'open projects' to launch directly!",
          "",
        ])
        break

      case "connect":
        pushLines([
          { text: "LET'S CONNECT", type: "heading" },
          "  1:1 Session: https://topmate.io/lakshay_dhoundiyal",
          "  Email:       lakshaydhoundiyal0@gmail.com",
          "",
        ])
        break

      default:
        pushLines([
          { text: `zsh: command not found: ${mainCommand}`, type: "error" },
          'Type "help" to see available commands.',
          "",
        ])
    }
  }

  const getLineClass = (type?: OutputLine["type"]) => {
    switch (type) {
      case "prompt":
        return activeTheme.prompt
      case "heading":
        return `${activeTheme.accent} font-bold`
      case "accent":
        return activeTheme.accent
      case "error":
        return "text-red-400"
      case "success":
        return "text-emerald-400"
      case "info":
        return "text-gray-400"
      default:
        return activeTheme.text
    }
  }

  return (
    <div
      ref={terminalRef}
      className={`h-full ${activeTheme.bg} ${activeTheme.text} p-4 font-mono text-[13px] leading-relaxed overflow-auto select-text`}
    >
      {history.map((line, index) => (
        <div key={index} className={`whitespace-pre-wrap ${getLineClass(line.type)}`}>
          {line.text}
        </div>
      ))}

      <div className="flex items-center">
        <span className={`mr-2 font-semibold flex-shrink-0 ${activeTheme.prompt}`}>
          lakshay@macbook-pro {cwdPath} %
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`flex-1 bg-transparent outline-none ${activeTheme.caret} ${activeTheme.text}`}
          autoFocus
          spellCheck={false}
          autoComplete="off"
        />
      </div>
    </div>
  )
}
