"use client"

import type React from "react"
import { useState } from "react"
import {
  Plus,
  Search,
  Trash2,
  Pin,
  Edit3,
  Eye,
  Copy,
  Check,
  ExternalLink,
  FolderOpen,
  FileText,
  Lock,
} from "lucide-react"

interface NotesProps {
  isDarkMode?: boolean
}

interface NoteItem {
  id: number
  title: string
  content: string
  date: string
  pinned?: boolean
  isCustom?: boolean
}

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 1,
    title: "About Me",
    pinned: true,
    content: `# Lakshay Dhoundiyal

## Full Stack Developer & Cyber Security Researcher

### Professional Summary
A World Record holder with over 4.5 years of internship experience across multiple domains. Hold a Master’s degree in Informatics from the Institute of Informatics and Communication (IIC), UDSC, and a Bachelors degree in Electronics from ARSD College, Delhi University. Worked as a Full-Stack Developer at Samarth eGov, MoE and in startup environments, where I built scalable, high-performance applications with a focus on secure system design. As a Cybersecurity Researcher and former intern at I4C (Ministry of Home Affairs), I worked with OSINT techniques and vulnerability assessment, and reported multiple security issues to CERT-In and NCIIPC, contributing to securing platforms like IBPS. Solved 5400+ problems across platforms including LeetCode, HackerRank, CodeChef, InterviewBit, and GFG, strengthening my problem-solving and DSA skills. I also mentor on Topmate and Unstop, have built a LinkedIn network of 26K+ followers, and share technical insights through blogs on Hashnode.

### Education

Master's Degree
M.Sc. Informatics (2024 - 2026)
Institute of Informatics and Communication (IIC), UDSC, Delhi
CGPA - 8.41

Professional Course
Advance Certification in Information Security (2024 - 2026)
Indira Gandhi National Open University (IGNOU), Noida

Bachelor's Degree
B.Sc. (Hons) Electronics (2021-2024)
ARSD College, Delhi University
CGPA - 8.32

Diploma
Training and Diploma in Ethical Hacking (Jan 2024 - Aug 2024)
Global Defensive Security, Bhopal | Remote
Score - 90%

Intermediate
Science Stream (PCM with Eco)
Ramjas International School, R.K Puram
Score - 93%

### Co-Curricular Roles
- Placement Coordinator at The Placement Cell, IIC, UDSC
- Vice President and Technical Head - ElectroSpark ARSD (Society of Electronics Department)
- Team Member - Content Department of E-Cell, ARSD
- Web Developer - IT Cell, ARSD
- Student Representative - Student Faculty Committee

### Quick Links
- Internships/Experience: https://lakshayd-internships.vercel.app
- Publications: https://lakshay-dhoundiyal-publications.vercel.app
- Projects: https://lakshay-projects.vercel.app
- Hackathons: https://lakshay-hackathons.vercel.app

### Connect With Me
- Website: https://lakshay-3d-website.netlify.app/
- LinkedIn: https://www.linkedin.com/in/lakshay-dhoundiyal-531b25259
- GitHub: https://github.com/LakshayD02
- Blogs: https://lakshaydhoundiyal.hashnode.dev/
- Email: lakshaydhoundiyal0@gmail.com`,
    date: "Today, 10:30 AM",
  },
  {
    id: 2,
    title: "Technical Skills",
    pinned: true,
    content: `# Technical Skills

## Programming Languages
- Python, C/C++, Bash, Go, Java, JavaScript, PHP, SQL, TypeScript

## Frameworks & Libraries
- Flask, Django, React.js, Angular, Express.js, Next.js, PayloadCMS

## Web Technologies
- HTML5, CSS3, Bootstrap, Node.js, Tailwind CSS, WebSockets, JWT, jQuery

## Databases & ORM
- MySQL, PostgreSQL, MongoDB, Firebase, Supabase, Prisma, SQLite

## Cloud & DevOps
- AWS, Docker, Kubernetes, GitHub Actions, CI/CD, Nginx, Netlify, Vercel, Heroku

## Developer Tools
- Git, GitHub, Burp Suite, Metasploit, Postman, Linux, Figma, Arduino IDE`,
    date: "Yesterday, 3:15 PM",
  },
  {
    id: 3,
    title: "Achievements",
    content: `# Achievements & Recognition

## International Book of Records
Youngest to Complete Maximum Internships
https://www.internationalbookofrecords.com/records/youngest-to-complete-maximum-internships/

## India Book of Records
Maximum Virtual and Remote Internships Completed by an Individual in Different Domains
https://indiabookofrecords.in/maximum-virtual-and-remote-internships-completed-by-an-individual-in-different-domains/

## Professional Network
- 26k+ LinkedIn connections
- Active engagement in tech communities

## Technical Blogging
- Published articles on cybersecurity & web development
- Blog: https://lakshaydhoundiyal.hashnode.dev/

## Certifications
- Training and Diploma in Ethical Hacking (90% score)
- Advance Certification in Information Security (ongoing)

## Academic Excellence
- M.Sc. Informatics: 8.41 CGPA
- B.Sc. Electronics (Hons): 8.32 CGPA
- Intermediate: 93% (PCM with Economics)`,
    date: "Yesterday, 11:00 AM",
  },
  {
    id: 4,
    title: "Services I Offer",
    content: `# My Services

## Web Development
- Full-stack web applications
- Responsive & modern UI/UX design
- E-commerce platforms
- Portfolio & business websites
- CMS integration (WordPress, etc.)

## Software Development
- Custom software solutions
- Desktop applications
- API development & integration
- Database design & management
- System automation scripts

## Cybersecurity & Pentesting
- Vulnerability assessment
- Penetration testing
- Security audits
- Secure code review
- Security implementation

## Content Writing & Technical Blogging
- Technical articles & tutorials
- Cybersecurity blogs
- Documentation writing
- SEO-optimized content

## Graphic Designing
- UI/UX design (Figma/Canva)
- Brand identity & logos
- Social media graphics
- Marketing materials

## Schedule a Consultation
Book a 1:1 session: https://topmate.io/lakshay_dhoundiyal`,
    date: "Today, 9:00 AM",
  },
  {
    id: 5,
    title: "Quick Links",
    content: `# Important Links

## Portfolio & Socials

My Resume
https://drive.google.com/file/d/1UyYltHXVArj85EQPt2oSAkBI34C4mP5J/view

Main Portfolio
https://lakshay-3d-website.netlify.app/

LinkedIn (26k+ network)
https://www.linkedin.com/in/lakshay-dhoundiyal-531b25259

GitHub
https://github.com/LakshayD02

Technical Blog (Hashnode)
https://lakshaydhoundiyal.hashnode.dev/

Beacons Page
https://beacons.ai/lakshaydhoundiyal/home

## Internships & Experience
https://lakshayd-internships.vercel.app

## Publications
https://lakshay-dhoundiyal-publications.vercel.app

## Projects
https://lakshay-projects.vercel.app

## Hackathons
https://lakshay-hackathons.vercel.app

## Recognition

International Book of Records
https://www.internationalbookofrecords.com/records/youngest-to-complete-maximum-internships/

India Book of Records
https://indiabookofrecords.in/maximum-virtual-and-remote-internships-completed-by-an-individual-in-different-domains/

## Connect With Me

Topmate (1:1 Sessions)
https://topmate.io/lakshay_dhoundiyal

Email
lakshaydhoundiyal0@gmail.com

All links open in new tabs. Feel free to connect!`,
    date: "Dec 8, 2024",
  },
]

export default function Notes({ isDarkMode = true }: NotesProps) {
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES)
  const [selectedNoteId, setSelectedNoteId] = useState<number>(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [copied, setCopied] = useState(false)

  const selectedNote = notes.find((note) => note.id === selectedNoteId) || notes[0]

  const filteredNotes = notes
    .filter(
      (n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))

  const handleCreateNote = () => {
    const newId = Date.now()
    const newNote: NoteItem = {
      id: newId,
      title: "Untitled Note",
      content: "# Untitled Note\n\nStart writing your thoughts here...",
      date: "Just now (Session)",
      pinned: false,
      isCustom: true,
    }
    setNotes((prev) => [newNote, ...prev])
    setSelectedNoteId(newId)
    setIsEditing(true)
  }

  const handleSelectNote = (note: NoteItem) => {
    setSelectedNoteId(note.id)
    if (!note.isCustom) {
      setIsEditing(false)
    }
  }

  const handleDeleteNote = (id: number) => {
    const target = notes.find((n) => n.id === id)
    if (!target?.isCustom || notes.length <= 1) return
    const remaining = notes.filter((n) => n.id !== id)
    setNotes(remaining)
    if (selectedNoteId === id && remaining.length > 0) {
      setSelectedNoteId(remaining[0].id)
      if (!remaining[0].isCustom) {
        setIsEditing(false)
      }
    }
  }

  const handleTogglePin = (id: number) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)))
  }

  const handleContentChange = (value: string) => {
    if (!selectedNote?.isCustom) return
    const firstHeading = value
      .split("\n")
      .find((line) => line.trim().length > 0)
      ?.replace(/^#+\s*/, "")
      .trim()

    setNotes((prev) =>
      prev.map((note) =>
        note.id === selectedNoteId && note.isCustom
          ? {
            ...note,
            content: value,
            title: firstHeading ? firstHeading.slice(0, 40) : "Untitled Note",
            date: "Edited just now (Session)",
          }
          : note
      )
    )
  }

  const handleCopyNote = async () => {
    if (!selectedNote) return
    try {
      await navigator.clipboard.writeText(selectedNote.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const renderInlineText = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g
    const parts = text.split(urlRegex)
    return parts.map((part, i) =>
      part.match(urlRegex) ? (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 underline decoration-amber-500/50 underline-offset-2 font-medium transition-colors ${isDarkMode ? "text-amber-400 hover:text-amber-300" : "text-amber-700 hover:text-amber-600"
            }`}
        >
          {part}
          <ExternalLink className="w-3 h-3 inline" />
        </a>
      ) : (
        <span key={i}>{part}</span>
      )
    )
  }

  const renderContent = (content: string) => {
    const lines = content.split("\n")
    const renderedLines: React.ReactNode[] = []
    let listItems: React.ReactNode[] = []

    const flushList = (keyPrefix: string) => {
      if (listItems.length > 0) {
        renderedLines.push(
          <ul key={`list-${keyPrefix}`} className="list-disc ml-6 mb-4 space-y-1.5 marker:text-amber-500">
            {listItems}
          </ul>
        )
        listItems = []
      }
    }

    lines.forEach((line, idx) => {
      if (line.startsWith("# ")) {
        flushList(String(idx))
        renderedLines.push(
          <h1
            key={idx}
            className={`text-2xl sm:text-3xl font-bold tracking-tight pb-2 mb-4 mt-2 border-b ${isDarkMode ? "text-white border-white/10" : "text-gray-900 border-black/10"
              }`}
          >
            {line.slice(2)}
          </h1>
        )
      } else if (line.startsWith("## ")) {
        flushList(String(idx))
        renderedLines.push(
          <h2
            key={idx}
            className={`text-lg sm:text-xl font-semibold mb-2.5 mt-5 flex items-center gap-2 ${isDarkMode ? "text-amber-300" : "text-amber-700"
              }`}
          >
            <span className="w-1 h-4 rounded-full bg-amber-500 inline-block" />
            {line.slice(3)}
          </h2>
        )
      } else if (line.startsWith("### ")) {
        flushList(String(idx))
        renderedLines.push(
          <h3
            key={idx}
            className={`text-base font-semibold mb-1.5 mt-3 ${isDarkMode ? "text-gray-200" : "text-gray-800"
              }`}
          >
            {line.slice(4)}
          </h3>
        )
      } else if (line.startsWith("- ") || line.startsWith("• ")) {
        const cleanText = line.slice(2)
        listItems.push(
          <li key={`li-${idx}`} className={`text-[14px] leading-relaxed ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
            {renderInlineText(cleanText)}
          </li>
        )
      } else if (line.trim() !== "") {
        flushList(String(idx))
        renderedLines.push(
          <p key={idx} className={`text-[14px] leading-relaxed mb-2.5 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
            {renderInlineText(line)}
          </p>
        )
      } else {
        flushList(String(idx))
        renderedLines.push(<div key={idx} className="h-2" />)
      }
    })

    flushList("end")
    return renderedLines
  }

  const wordCount = selectedNote?.content.trim() ? selectedNote.content.trim().split(/\s+/).length : 0

  return (
    <div
      className={`flex h-full select-text ${isDarkMode ? "bg-[#1c1c1e] text-white" : "bg-[#fbfbfa] text-gray-900"
        }`}
    >
      {/* Apple Notes Sidebar */}
      <div
        className={`w-64 sm:w-72 flex-shrink-0 border-r flex flex-col ${isDarkMode ? "bg-[#242426] border-white/10" : "bg-[#f4f2ed] border-black/10"
          }`}
      >
        <div className={`p-3 border-b ${isDarkMode ? "border-white/10" : "border-black/10"}`}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-amber-500" />
              <h2 className="font-semibold text-sm tracking-tight">All iCloud Notes</h2>
            </div>
            <button
              onClick={handleCreateNote}
              title="New Note"
              className="w-7 h-7 rounded-lg bg-amber-500 hover:bg-amber-400 text-black flex items-center justify-center shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          <div
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${isDarkMode
                ? "bg-black/25 border-white/10 text-white"
                : "bg-white border-black/10 text-gray-800"
              }`}
          >
            <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full bg-transparent focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-2 space-y-1">
          {filteredNotes.map((note) => {
            const isSelected = selectedNote?.id === note.id
            const preview = note.content
              .split("\n")
              .slice(1)
              .find((l) => l.trim().length > 0)
              ?.replace(/^#+\s*/, "") || "No additional text"

            return (
              <div
                key={note.id}
                onClick={() => handleSelectNote(note)}
                className={`p-2.5 rounded-xl cursor-pointer transition-all ${isSelected
                    ? isDarkMode
                      ? "bg-amber-500/20 border border-amber-500/40"
                      : "bg-amber-400/25 border border-amber-500/40"
                    : isDarkMode
                      ? "hover:bg-white/5 border border-transparent"
                      : "hover:bg-black/5 border border-transparent"
                  }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-semibold text-[13px] truncate">{note.title}</h3>
                  {note.pinned && <Pin className="w-3 h-3 text-amber-500 flex-shrink-0" />}
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px]">
                  <span className={isDarkMode ? "text-gray-400 flex-shrink-0" : "text-gray-500 flex-shrink-0"}>
                    {note.date.split(",")[0]}
                  </span>
                  <span className={`truncate ${isDarkMode ? "text-gray-500" : "text-gray-500"}`}>{preview}</span>
                </div>
              </div>
            )
          })}
        </div>

        <div
          className={`px-3 py-2 text-[11px] border-t flex items-center justify-between ${isDarkMode ? "border-white/10 text-gray-500" : "border-black/10 text-gray-500"
            }`}
        >
          <span>{notes.length} Notes</span>
          <span>{wordCount} words</span>
        </div>
      </div>

      {/* Note Editor / Reader */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedNote && (
          <>
            <div
              className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 ${isDarkMode ? "border-white/10 bg-[#202022]" : "border-black/10 bg-[#f9f8f4]"
                }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span className="text-xs text-gray-400 truncate">{selectedNote.date}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleTogglePin(selectedNote.id)}
                  title={selectedNote.pinned ? "Unpin Note" : "Pin Note"}
                  className={`p-1.5 rounded-lg text-xs transition-colors ${selectedNote.pinned
                      ? "bg-amber-500/20 text-amber-500"
                      : isDarkMode
                        ? "hover:bg-white/10 text-gray-400"
                        : "hover:bg-black/5 text-gray-600"
                    }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={handleCopyNote}
                  title="Copy Markdown"
                  className={`p-1.5 rounded-lg text-xs transition-colors ${isDarkMode ? "hover:bg-white/10 text-gray-400" : "hover:bg-black/5 text-gray-600"
                    }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                {selectedNote.isCustom ? (
                  <>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${isEditing
                          ? "bg-amber-500 text-black"
                          : isDarkMode
                            ? "bg-white/10 hover:bg-white/15 text-white"
                            : "bg-black/5 hover:bg-black/10 text-gray-800"
                        }`}
                    >
                      {isEditing ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleDeleteNote(selectedNote.id)}
                      title="Delete Note"
                      className="p-1.5 rounded-lg text-xs text-red-400 hover:bg-red-500/15 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <span
                    title="Portfolio notes are read-only. Click + to create a temporary note."
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 ${isDarkMode ? "bg-white/5 text-gray-400" : "bg-black/5 text-gray-500"
                      }`}
                  >
                    <Lock className="w-3 h-3" />
                    Read-only
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 sm:p-8">
              {isEditing && selectedNote.isCustom ? (
                <textarea
                  value={selectedNote.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className={`w-full h-full bg-transparent resize-none focus:outline-none font-mono text-sm leading-relaxed ${isDarkMode ? "text-gray-200" : "text-gray-800"
                    }`}
                  placeholder="Write your note in Markdown..."
                  autoFocus
                />
              ) : (
                <div className="max-w-3xl mx-auto">{renderContent(selectedNote.content)}</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
