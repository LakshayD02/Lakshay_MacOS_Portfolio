"use client"

import { useState, useEffect, useRef, useCallback, memo } from "react"
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Home,
  Star,
  Plus,
  Search,
  Wifi,
  X,
  Globe,
  ExternalLink,
  Shield,
  Lock,
  Calculator,
  BookOpen,
  Code2,
  Video,
  Sparkles,
  Clock,
} from "lucide-react"

interface SafariProps {
  isDarkMode?: boolean
}

interface Tab {
  id: string
  title: string
  url: string
  isLoading: boolean
}

type SearchEngine = "google" | "duckduckgo" | "github" | "wikipedia"
type SearchCategory = "all" | "wikipedia" | "github" | "videos"

interface SearchResultItem {
  title: string
  url: string
  displayUrl: string
  description: string
  source: "wikipedia" | "github" | "portfolio" | "web" | "video"
  meta?: string
}

interface KnowledgePanel {
  title: string
  subtitle?: string
  extract: string
  url: string
  thumbnail?: string
}

const PORTFOLIO_KNOWLEDGE = [
  {
    keywords: ["lakshay", "dhoundiyal", "portfolio", "developer", "about", "who"],
    title: "Lakshay Dhoundiyal — Full Stack Developer & Cybersecurity Researcher",
    url: "https://lakshay-3d-website.netlify.app/",
    displayUrl: "lakshay-3d-website.netlify.app",
    description:
      "M.Sc. Informatics at IIC, Delhi University. 4+ years of experience in full-stack web development, ethical hacking, and 4300+ competitive programming problems solved. India Book of Records holder.",
  },
  {
    keywords: ["project", "projects", "work", "apps", "lakshay"],
    title: "Lakshay's Projects Showcase",
    url: "https://lakshay-projects.vercel.app/",
    displayUrl: "lakshay-projects.vercel.app",
    description:
      "Explore full-stack web apps, cybersecurity tools, AI integrations, and open-source projects built with Next.js, React, Node.js, Python, and Docker.",
  },
  {
    keywords: ["github", "code", "repo", "repos", "lakshayd02"],
    title: "LakshayD02 (Lakshay Dhoundiyal) · GitHub",
    url: "https://github.com/LakshayD02",
    displayUrl: "github.com/LakshayD02",
    description: "Open-source repositories, full-stack applications, security scripts, and competitive programming solutions.",
  },
  {
    keywords: ["resume", "cv", "hire", "job", "internship", "internships"],
    title: "Lakshay Dhoundiyal — Resume & Internships",
    url: "https://lakshay-internships.vercel.app",
    displayUrl: "lakshay-internships.vercel.app",
    description: "View internship history, technical skills, certifications, and downloadable Full Stack & Cybersecurity resumes.",
  },
  {
    keywords: ["blog", "blogs", "article", "hashnode", "write", "cybersecurity"],
    title: "Lakshay's Technical Blog — Hashnode",
    url: "https://lakshaydhoundiyal.hashnode.dev/",
    displayUrl: "lakshaydhoundiyal.hashnode.dev",
    description: "In-depth technical articles on cybersecurity, penetration testing, React/Next.js, and modern web architecture.",
  },
]

function tryEvaluateMath(expr: string): string | null {
  const cleaned = expr.trim()
  if (!/^[0-9+\-*/().%\s^]+$/.test(cleaned)) return null
  if (!/[+\-*/%^]/.test(cleaned)) return null
  try {
    const normalized = cleaned.replace(/\^/g, "**")
    // Safe arithmetic-only evaluation
    const fn = new Function(`"use strict"; return (${normalized});`)
    const result = fn()
    if (typeof result === "number" && Number.isFinite(result)) {
      return Number.isInteger(result) ? result.toString() : result.toFixed(6).replace(/\.?0+$/, "")
    }
    return null
  } catch {
    return null
  }
}

const SearchResults = memo(
  ({
    query,
    engine,
    isDarkMode,
    onNavigate,
    onSearch,
  }: {
    query: string
    engine: SearchEngine
    isDarkMode: boolean
    onNavigate: (url: string) => void
    onSearch: (q: string) => void
  }) => {
    const [results, setResults] = useState<SearchResultItem[]>([])
    const [knowledge, setKnowledge] = useState<KnowledgePanel | null>(null)
    const [mathResult, setMathResult] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [category, setCategory] = useState<SearchCategory>("all")
    const [searchTime, setSearchTime] = useState<string>("0.24")

    useEffect(() => {
      let cancelled = false
      const startTime = performance.now()
      setIsLoading(true)
      setKnowledge(null)
      setMathResult(tryEvaluateMath(query))

      const fetchResults = async () => {
        const collected: SearchResultItem[] = []
        const qLower = query.toLowerCase()

        // 1. Portfolio knowledge match
        PORTFOLIO_KNOWLEDGE.forEach((item) => {
          if (item.keywords.some((kw) => qLower.includes(kw))) {
            collected.push({
              title: item.title,
              url: item.url,
              displayUrl: item.displayUrl,
              description: item.description,
              source: "portfolio",
              meta: "Portfolio Match",
            })
          }
        })

        // 2. Live Wikipedia search + summary (CORS-friendly with origin=*)
        const wikiPromise = fetch(
          `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
            query
          )}&srlimit=5&format=json&origin=*`
        )
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)

        // 3. Live GitHub repositories search
        const ghPromise = fetch(
          `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=4`
        )
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)

        // 4. Wikipedia REST summary for top knowledge panel
        const wikiSummaryPromise = fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query.trim().replace(/\s+/g, "_"))}`
        )
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)

        const [wikiData, ghData, summaryData] = await Promise.all([
          wikiPromise,
          ghPromise,
          wikiSummaryPromise,
        ])

        if (cancelled) return

        if (summaryData && summaryData.extract && summaryData.type !== "disambiguation") {
          setKnowledge({
            title: summaryData.title || query,
            subtitle: summaryData.description,
            extract: summaryData.extract,
            url: summaryData.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`,
            thumbnail: summaryData.thumbnail?.source,
          })
        }

        if (wikiData?.query?.search?.length) {
          wikiData.query.search.forEach((item: any) => {
            const cleanSnippet = item.snippet.replace(/<[^>]+>/g, "")
            const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/\s+/g, "_"))}`
            collected.push({
              title: `${item.title} — Wikipedia`,
              url: pageUrl,
              displayUrl: `en.wikipedia.org › wiki › ${item.title.replace(/\s+/g, "_")}`,
              description: `${cleanSnippet}...`,
              source: "wikipedia",
              meta: `${item.wordcount?.toLocaleString() || ""} words`,
            })
          })
        }

        if (ghData?.items?.length) {
          ghData.items.forEach((repo: any) => {
            collected.push({
              title: `${repo.full_name} — GitHub`,
              url: repo.html_url,
              displayUrl: `github.com › ${repo.full_name}`,
              description: repo.description || "No description provided.",
              source: "github",
              meta: `★ ${repo.stargazers_count?.toLocaleString() || 0}${repo.language ? ` · ${repo.language}` : ""}`,
            })
          })
        }

        // Add direct web & video results
        collected.push(
          {
            title: `${query} - Google Search`,
            url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
            displayUrl: `www.google.com › search?q=${encodeURIComponent(query)}`,
            description: `Explore live web results, news, and top answers for "${query}" directly on Google.`,
            source: "web",
          },
          {
            title: `${query} - Stack Overflow Discussions`,
            url: `https://stackoverflow.com/search?q=${encodeURIComponent(query)}`,
            displayUrl: `stackoverflow.com › search?q=${encodeURIComponent(query)}`,
            description: `Browse developer Q&A, code snippets, and solutions related to ${query}.`,
            source: "web",
          },
          {
            title: `${query} - YouTube Videos & Tutorials`,
            url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
            displayUrl: `www.youtube.com › results?search_query=${encodeURIComponent(query)}`,
            description: `Watch walkthroughs, tutorials, and talks about "${query}" on YouTube.`,
            source: "video",
          }
        )

        const elapsed = ((performance.now() - startTime) / 1000).toFixed(2)
        setSearchTime(elapsed)
        setResults(collected)
        setIsLoading(false)
      }

      fetchResults()
      return () => {
        cancelled = true
      }
    }, [query])

    const filteredResults = results.filter((r) => {
      if (category === "all") return true
      if (category === "wikipedia") return r.source === "wikipedia"
      if (category === "github") return r.source === "github"
      if (category === "videos") return r.source === "video"
      return true
    })

    const mutedText = isDarkMode ? "text-gray-400" : "text-gray-600"
    const cardBg = isDarkMode ? "bg-[#1c1c1e] border-white/10" : "bg-white border-gray-200"
    const linkColor = isDarkMode ? "text-blue-400" : "text-blue-700"
    const greenUrl = isDarkMode ? "text-emerald-400" : "text-emerald-700"

    const relatedQueries = [
      `${query} tutorial`,
      `${query} github`,
      `${query} documentation`,
      `what is ${query}`,
    ]

    return (
      <div className={`min-h-full ${isDarkMode ? "bg-[#121214]" : "bg-[#f8f9fa]"}`}>
        {/* Search Subheader & Category Tabs */}
        <div
          className={`border-b ${
            isDarkMode ? "border-white/10 bg-[#18181b]" : "border-gray-200 bg-white"
          } px-6 pt-3`}
        >
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 sm:gap-2">
              {[
                { id: "all", label: "All", icon: Search },
                { id: "wikipedia", label: "Wikipedia", icon: BookOpen },
                { id: "github", label: "GitHub", icon: Code2 },
                { id: "videos", label: "Videos", icon: Video },
              ].map((tab) => {
                const Icon = tab.icon
                const active = category === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setCategory(tab.id as SearchCategory)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
                      active
                        ? "border-blue-500 text-blue-500"
                        : `border-transparent ${mutedText} hover:text-blue-400`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <button
              onClick={() =>
                window.open(
                  engine === "duckduckgo"
                    ? `https://duckduckgo.com/?q=${encodeURIComponent(query)}`
                    : `https://www.google.com/search?q=${encodeURIComponent(query)}`,
                  "_blank"
                )
              }
              className="text-xs px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 flex items-center gap-1.5 font-medium transition-colors mb-1"
            >
              Open in {engine === "duckduckgo" ? "DuckDuckGo" : "Google"}
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="max-w-5xl mx-auto p-6">
          {!isLoading && (
            <p className={`text-xs ${mutedText} mb-4`}>
              About {filteredResults.length} results ({searchTime} seconds) for{" "}
              <span className="font-semibold">"{query}"</span>
            </p>
          )}

          {isLoading ? (
            <div className="space-y-4 py-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className={`rounded-xl border p-4 animate-pulse ${cardBg}`}>
                  <div className="h-3 w-48 bg-gray-500/20 rounded mb-2" />
                  <div className="h-5 w-72 bg-blue-500/20 rounded mb-2" />
                  <div className="h-3 w-full bg-gray-500/15 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Results Column */}
              <div className="lg:col-span-2 space-y-4">
                {/* Instant Calculator Widget */}
                {mathResult !== null && (
                  <div className={`rounded-xl border p-5 ${cardBg} shadow-sm`}>
                    <div className="flex items-center gap-2 text-xs font-medium text-blue-500 mb-2">
                      <Calculator className="w-4 h-4" />
                      Instant Calculator
                    </div>
                    <div className={`text-sm ${mutedText}`}>{query} =</div>
                    <div className="text-3xl font-bold mt-1">{mathResult}</div>
                  </div>
                )}

                {filteredResults.length === 0 ? (
                  <div className={`rounded-xl border p-8 text-center ${cardBg}`}>
                    <p className="font-medium mb-1">No {category} results found for "{query}"</p>
                    <p className={`text-sm ${mutedText}`}>Try switching back to the "All" tab or opening on Google.</p>
                  </div>
                ) : (
                  filteredResults.map((result, index) => (
                    <div
                      key={index}
                      className={`rounded-xl border p-4 transition-all hover:shadow-md ${cardBg}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-xs truncate ${greenUrl}`}>{result.displayUrl}</span>
                        {result.meta && (
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full flex-shrink-0 ${
                              result.source === "portfolio"
                                ? "bg-amber-500/15 text-amber-500 font-medium"
                                : isDarkMode
                                ? "bg-white/10 text-gray-300"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {result.meta}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onNavigate(result.url)}
                        className={`${linkColor} text-base sm:text-lg font-medium hover:underline text-left block mb-1`}
                      >
                        {result.title}
                      </button>
                      <p className={`text-sm leading-relaxed ${mutedText}`}>{result.description}</p>
                    </div>
                  ))
                )}

                {/* Related Searches */}
                <div className={`rounded-xl border p-4 ${cardBg}`}>
                  <div className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    Related searches
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {relatedQueries.map((rq) => (
                      <button
                        key={rq}
                        onClick={() => onSearch(rq)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                          isDarkMode ? "bg-white/5 hover:bg-white/10" : "bg-gray-100 hover:bg-gray-200"
                        }`}
                      >
                        <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span className="truncate">{rq}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Knowledge Panel Column */}
              <div className="space-y-4">
                {knowledge && (
                  <div className={`rounded-xl border p-5 ${cardBg} shadow-sm`}>
                    {knowledge.thumbnail && (
                      <img
                        src={knowledge.thumbnail}
                        alt={knowledge.title}
                        className="w-full h-40 object-cover rounded-lg mb-3"
                      />
                    )}
                    <h3 className="text-lg font-semibold">{knowledge.title}</h3>
                    {knowledge.subtitle && (
                      <p className={`text-xs ${mutedText} mt-0.5 mb-3 capitalize`}>{knowledge.subtitle}</p>
                    )}
                    <p className={`text-sm leading-relaxed ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                      {knowledge.extract}
                    </p>
                    <button
                      onClick={() => onNavigate(knowledge.url)}
                      className="mt-3 text-xs text-blue-500 hover:underline inline-flex items-center gap-1 font-medium"
                    >
                      Read more on Wikipedia <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className={`rounded-xl border p-4 ${cardBg}`}>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                    Search Elsewhere
                  </h4>
                  <div className="space-y-1.5 text-sm">
                    <button
                      onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank")}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                        isDarkMode ? "hover:bg-white/10" : "hover:bg-gray-100"
                      }`}
                    >
                      <span>Google Search</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </button>
                    <button
                      onClick={() => window.open(`https://duckduckgo.com/?q=${encodeURIComponent(query)}`, "_blank")}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                        isDarkMode ? "hover:bg-white/10" : "hover:bg-gray-100"
                      }`}
                    >
                      <span>DuckDuckGo</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </button>
                    <button
                      onClick={() => window.open(`https://github.com/search?q=${encodeURIComponent(query)}`, "_blank")}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                        isDarkMode ? "hover:bg-white/10" : "hover:bg-gray-100"
                      }`}
                    >
                      <span>GitHub Search</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }
)

SearchResults.displayName = "SearchResults"

// Memoized WebView component
const WebView = memo(
  ({
    tab,
    engine,
    isDarkMode,
    onOpenInNewTab,
    onNavigate,
    onSearch,
  }: {
    tab: Tab
    engine: SearchEngine
    isDarkMode: boolean
    onOpenInNewTab: (url: string) => void
    onNavigate: (url: string) => void
    onSearch: (q: string) => void
  }) => {
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
      setError(null)
    }, [tab.url])

    if (tab.url === "home") {
      return null
    }

    // Intercept search URLs to render our rich Google-like SearchResults view
    if (tab.url.startsWith("search://") || tab.url.includes("google.com/search")) {
      let searchParams: string | null = null
      if (tab.url.startsWith("search://")) {
        searchParams = decodeURIComponent(tab.url.replace("search://", ""))
      } else {
        try {
          searchParams = new URL(tab.url).searchParams.get("q")
        } catch {
          searchParams = null
        }
      }
      if (searchParams) {
        return (
          <SearchResults
            query={searchParams}
            engine={engine}
            isDarkMode={isDarkMode}
            onNavigate={(url) => {
              const blocked = ["google.com", "youtube.com", "github.com", "linkedin.com", "stackoverflow.com"]
              if (blocked.some((b) => url.includes(b))) {
                onOpenInNewTab(url)
              } else {
                onNavigate(url)
              }
            }}
            onSearch={onSearch}
          />
        )
      }
    }

    const blockedSites = [
      "google.com",
      "youtube.com",
      "facebook.com",
      "twitter.com",
      "instagram.com",
      "github.com",
      "linkedin.com",
      "stackoverflow.com",
    ]
    const isBlocked = blockedSites.some((site) => tab.url.includes(site))

    if (isBlocked) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
          <div
            className={`w-20 h-20 mb-4 flex items-center justify-center rounded-2xl ${
              isDarkMode ? "bg-gray-800" : "bg-gray-100"
            }`}
          >
            <Globe className={`w-10 h-10 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`} />
          </div>
          <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
            External Site Protected
          </h3>
          <p className={`text-sm mb-5 max-w-md ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
            {new URL(tab.url).hostname} sets X-Frame-Options to prevent embedding inside iframes. Open it directly in a
            new browser tab.
          </p>
          <button
            onClick={() => window.open(tab.url, "_blank")}
            className="px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl flex items-center gap-2 font-medium shadow-sm transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Open {new URL(tab.url).hostname}
          </button>
        </div>
      )
    }

    return (
      <div className="w-full h-full relative">
        {tab.isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        )}
        {error ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-red-500 mb-2">Failed to load website</p>
              <button onClick={() => window.open(tab.url, "_blank")} className="text-blue-500 hover:underline">
                Open in new tab instead
              </button>
            </div>
          </div>
        ) : (
          <iframe
            src={tab.url}
            className="w-full h-full border-0 bg-white"
            title={tab.title}
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
            onError={() => setError("Failed to load")}
          />
        )}
      </div>
    )
  }
)

WebView.displayName = "WebView"

// Memoized HomePage component
const HomePage = memo(
  ({
    isDarkMode,
    onNavigate,
    onSearch,
    bookmarks,
    recentSearches,
  }: {
    isDarkMode: boolean
    onNavigate: (url: string) => void
    onSearch: (query: string) => void
    bookmarks: any[]
    recentSearches: string[]
  }) => {
    const [homeQuery, setHomeQuery] = useState("")
    const hoverBg = isDarkMode ? "hover:bg-white/10" : "hover:bg-black/5"
    const cardBg = isDarkMode ? "bg-white/5 border-white/10" : "bg-white/80 border-black/10"

    const quickSearches = ["React Next.js", "Cybersecurity", "Lakshay Projects", "256 * 128", "TypeScript"]

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      if (homeQuery.trim()) {
        onSearch(homeQuery.trim())
      }
    }

    return (
      <div className="p-6 sm:p-8 overflow-y-auto h-full">
        <div className="max-w-3xl mx-auto">
          {/* Safari Start Page Search Bar */}
          <div className="mb-8 mt-2 text-center">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-4">Safari Start Page</h1>
            <form onSubmit={handleSubmit} className="max-w-xl mx-auto relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={homeQuery}
                onChange={(e) => setHomeQuery(e.target.value)}
                placeholder="Search Wikipedia, GitHub, Math, or enter URL..."
                className={`w-full pl-11 pr-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  isDarkMode
                    ? "bg-[#1c1c1e] border-white/15 text-white placeholder-gray-500"
                    : "bg-white border-gray-200 text-gray-900 placeholder-gray-400 shadow-sm"
                }`}
              />
            </form>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
              {quickSearches.map((item) => (
                <button
                  key={item}
                  onClick={() => onSearch(item)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    isDarkMode
                      ? "border-white/10 bg-white/5 hover:bg-white/10 text-gray-300"
                      : "border-gray-200 bg-white hover:bg-gray-100 text-gray-600"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Favorites */}
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3">Favorites</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 mb-8">
            {bookmarks.map((link, index) => (
              <div
                key={index}
                className={`flex flex-col items-center p-3 rounded-xl ${hoverBg} cursor-pointer transition-colors`}
                onClick={() => onNavigate(link.url)}
              >
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-2 overflow-hidden">
                  <img src={link.icon || "/placeholder.svg"} alt={link.title} className="w-8 h-8 object-contain" />
                </div>
                <span className="text-xs font-medium text-center">{link.title}</span>
              </div>
            ))}
          </div>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Recent Searches
              </h2>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSearch(q)}
                    className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${cardBg} ${hoverBg}`}
                  >
                    <Search className="w-3 h-3 opacity-60" />
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Privacy Report */}
          <div className={`rounded-2xl border p-4 mb-8 flex items-center gap-4 ${cardBg}`}>
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Privacy Report</div>
              <div className="text-xs text-gray-400">
                Intelligent Tracking Prevention is active. 14 trackers prevented from profiling you.
              </div>
            </div>
          </div>

          {/* Profile Card */}
          <div className={`p-6 rounded-2xl border shadow-sm ${cardBg}`}>
            <div className="mb-4">
              <h3 className="text-2xl font-semibold tracking-tight">Lakshay Dhoundiyal</h3>
              <p className="text-sm text-gray-400 mt-1">Full Stack Developer & Cyber Security Researcher</p>
            </div>
            <p className="text-sm leading-relaxed opacity-85 mb-6">
              Building secure, performant web applications with a focus on user experience. Passionate about full-stack
              development, security research, and protecting digital assets from evolving cyber threats.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate("https://lakshay-projects.vercel.app/")}
                className="px-4 py-2 bg-[#007aff] hover:bg-[#005fc1] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                View Projects
              </button>
              <button
                onClick={() =>
                  onNavigate("https://drive.google.com/file/d/1Z09Ibl9qgYtegQjVwaMzzfZdbHbjZNNM/view?usp=drive_link")
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  isDarkMode ? "bg-white/10 hover:bg-white/15" : "bg-gray-200 hover:bg-gray-300"
                }`}
              >
                View Resume
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
)

HomePage.displayName = "HomePage"

export default function Safari({ isDarkMode = true }: SafariProps) {
  const [tabs, setTabs] = useState<Tab[]>([
    {
      id: "1",
      title: "Start Page",
      url: "home",
      isLoading: false,
    },
  ])
  const [activeTabId, setActiveTabId] = useState("1")
  const [urlInput, setUrlInput] = useState("")
  const [wifiEnabled, setWifiEnabled] = useState(true)
  const [showBookmarks, setShowBookmarks] = useState(false)
  const [searchEngine, setSearchEngine] = useState<SearchEngine>("google")
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [history, setHistory] = useState<{ [key: string]: string[] }>({})
  const [historyIndex, setHistoryIndex] = useState<{ [key: string]: number }>({})
  const lastLoadedUrlRef = useRef<{ [key: string]: string }>({})

  const bookmarks = [
    {
      id: "1",
      title: "LinkedIn",
      url: "https://www.linkedin.com/in/lakshay-dhoundiyal-531b25259",
      icon: "/linkedin.png",
    },
    {
      id: "2",
      title: "GitHub",
      url: "https://github.com/LakshayD02",
      icon: "/github.png",
    },
    {
      id: "3",
      title: "Stack Overflow",
      url: "https://stackoverflow.com/users/29207769/lakshayd02",
      icon: "/stackoverflow.png",
    },
  ]

  const activeTab = tabs.find((tab) => tab.id === activeTabId)

  useEffect(() => {
    const checkWifiStatus = () => {
      const status = localStorage.getItem("wifiEnabled")
      setWifiEnabled(status === null ? true : status === "true")
    }
    checkWifiStatus()
    const interval = setInterval(checkWifiStatus, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (activeTab) {
      if (activeTab.url === "home") {
        setUrlInput("")
      } else if (activeTab.url.startsWith("search://")) {
        setUrlInput(decodeURIComponent(activeTab.url.replace("search://", "")))
      } else if (activeTab.url.includes("google.com/search")) {
        try {
          const searchParams = new URL(activeTab.url).searchParams.get("q")
          setUrlInput(searchParams || activeTab.url)
        } catch {
          setUrlInput(activeTab.url)
        }
      } else {
        setUrlInput(activeTab.url)
      }
    }
  }, [activeTabId, activeTab?.url])

  const textColor = isDarkMode ? "text-white" : "text-gray-800"
  const bgColor = isDarkMode ? "bg-[#121214]" : "bg-white"
  const toolbarBg = isDarkMode ? "bg-[#1e1e20]" : "bg-[#f3f4f6]"
  const inputBg = isDarkMode ? "bg-black/35 border border-white/10" : "bg-white border border-gray-300"
  const borderColor = isDarkMode ? "border-white/10" : "border-gray-200"
  const cardBg = isDarkMode ? "bg-[#252528]" : "bg-white"
  const hoverBg = isDarkMode ? "hover:bg-white/10" : "hover:bg-gray-100"

  const searchOrNavigate = useCallback((query: string): string => {
    const trimmed = query.trim()
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,10})([\/\w \.-]*)*(\?.*)?\/?$/i
    if (urlPattern.test(trimmed) && !trimmed.includes(" ")) {
      return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
    }
    setRecentSearches((prev) => [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 6))
    return `search://${encodeURIComponent(trimmed)}`
  }, [])

  const getTitleFromUrl = useCallback((url: string) => {
    if (url === "home") return "Start Page"
    if (url.startsWith("search://")) {
      return `${decodeURIComponent(url.replace("search://", ""))} - Search`
    }
    try {
      const urlObj = new URL(url)
      return urlObj.hostname.replace("www.", "")
    } catch {
      return url.substring(0, 30)
    }
  }, [])

  const loadUrlInTab = useCallback(
    (tabId: string, newUrl: string) => {
      if (!wifiEnabled || newUrl === "home") return
      lastLoadedUrlRef.current[tabId] = newUrl

      setTabs((prev) =>
        prev.map((tab) =>
          tab.id === tabId
            ? { ...tab, isLoading: false, url: newUrl, title: getTitleFromUrl(newUrl) }
            : tab
        )
      )

      setHistory((prev) => {
        const tabHistory = prev[tabId] || []
        const currentIndex = historyIndex[tabId] ?? -1
        const newHistory = [...tabHistory.slice(0, currentIndex + 1), newUrl]
        return { ...prev, [tabId]: newHistory }
      })
      setHistoryIndex((prev) => ({ ...prev, [tabId]: (historyIndex[tabId] ?? -1) + 1 }))
    },
    [wifiEnabled, historyIndex, getTitleFromUrl]
  )

  const createNewTab = useCallback(
    (url?: string, title?: string) => {
      const newTab: Tab = {
        id: Date.now().toString(),
        title: title || "Start Page",
        url: url || "home",
        isLoading: false,
      }
      setTabs((prev) => [...prev, newTab])
      setActiveTabId(newTab.id)
      if (url && url !== "home") {
        setTimeout(() => loadUrlInTab(newTab.id, url), 20)
      }
    },
    [loadUrlInTab]
  )

  const closeTab = useCallback(
    (tabId: string, e: React.MouseEvent) => {
      e.stopPropagation()
      if (tabs.length === 1) return
      const remaining = tabs.filter((t) => t.id !== tabId)
      setTabs(remaining)
      if (activeTabId === tabId && remaining.length > 0) {
        setActiveTabId(remaining[0].id)
      }
    },
    [tabs, activeTabId]
  )

  const navigateToUrl = useCallback(
    (input: string, openInNewTab: boolean = false) => {
      const finalUrl = searchOrNavigate(input)
      if (openInNewTab) {
        createNewTab(finalUrl, getTitleFromUrl(finalUrl))
      } else if (activeTab) {
        loadUrlInTab(activeTabId, finalUrl)
      }
    },
    [searchOrNavigate, createNewTab, getTitleFromUrl, activeTab, activeTabId, loadUrlInTab]
  )

  const handleUrlSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (urlInput.trim()) {
        navigateToUrl(urlInput)
      }
    },
    [urlInput, navigateToUrl]
  )

  const handleRefresh = useCallback(() => {
    if (activeTab && activeTab.url !== "home" && wifiEnabled) {
      loadUrlInTab(activeTabId, activeTab.url)
    }
  }, [activeTab, wifiEnabled, activeTabId, loadUrlInTab])

  const handleGoBack = useCallback(() => {
    const tabHistory = history[activeTabId] || []
    const currentIndex = historyIndex[activeTabId] || 0
    if (currentIndex > 0) {
      const prevUrl = tabHistory[currentIndex - 1]
      setHistoryIndex((prev) => ({ ...prev, [activeTabId]: currentIndex - 1 }))
      setTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTabId ? { ...tab, url: prevUrl, title: getTitleFromUrl(prevUrl) } : tab
        )
      )
    }
  }, [history, historyIndex, activeTabId, getTitleFromUrl])

  const handleGoForward = useCallback(() => {
    const tabHistory = history[activeTabId] || []
    const currentIndex = historyIndex[activeTabId] || 0
    if (currentIndex < tabHistory.length - 1) {
      const nextUrl = tabHistory[currentIndex + 1]
      setHistoryIndex((prev) => ({ ...prev, [activeTabId]: currentIndex + 1 }))
      setTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTabId ? { ...tab, url: nextUrl, title: getTitleFromUrl(nextUrl) } : tab
        )
      )
    }
  }, [history, historyIndex, activeTabId, getTitleFromUrl])

  const handleGoHome = useCallback(() => {
    if (activeTab) {
      setTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTabId ? { ...tab, url: "home", title: "Start Page", isLoading: false } : tab
        )
      )
      setUrlInput("")
    }
  }, [activeTab, activeTabId])

  const NoInternetView = () => (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <div
        className={`w-24 h-24 mb-6 flex items-center justify-center rounded-full ${
          isDarkMode ? "bg-gray-800" : "bg-gray-200"
        }`}
      >
        <Wifi className={`w-12 h-12 ${isDarkMode ? "text-gray-600" : "text-gray-500"}`} />
      </div>
      <h2 className={`text-xl font-semibold mb-2 ${textColor}`}>You Are Not Connected to the Internet</h2>
      <p className={`text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"} mb-6`}>
        This page can't be displayed because your computer is currently offline.
      </p>
      <button
        className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white"
        onClick={handleRefresh}
      >
        Try Again
      </button>
    </div>
  )

  return (
    <div className={`h-full flex flex-col relative ${bgColor} ${textColor}`}>
      {/* Safari Unified Toolbar */}
      <div className={`${toolbarBg} border-b ${borderColor} px-3 py-2 flex items-center gap-2 flex-shrink-0`}>
        <div className="flex items-center gap-1">
          <button
            className={`p-1.5 rounded-md ${hoverBg} ${
              !history[activeTabId]?.length || (historyIndex[activeTabId] || 0) <= 0
                ? "opacity-40 cursor-not-allowed"
                : ""
            }`}
            onClick={handleGoBack}
            disabled={!history[activeTabId]?.length || (historyIndex[activeTabId] || 0) <= 0}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            className={`p-1.5 rounded-md ${hoverBg} ${
              !history[activeTabId]?.length ||
              (historyIndex[activeTabId] || 0) >= (history[activeTabId]?.length || 0) - 1
                ? "opacity-40 cursor-not-allowed"
                : ""
            }`}
            onClick={handleGoForward}
            disabled={
              !history[activeTabId]?.length ||
              (historyIndex[activeTabId] || 0) >= (history[activeTabId]?.length || 0) - 1
            }
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button className={`p-1.5 rounded-md ${hoverBg}`} onClick={handleRefresh} title="Reload">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button className={`p-1.5 rounded-md ${hoverBg}`} onClick={handleGoHome} title="Start Page">
            <Home className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address / Search Bar */}
        <form onSubmit={handleUrlSubmit} className={`flex-1 flex items-center ${inputBg} rounded-lg px-3 py-1.5`}>
          {activeTab?.url.startsWith("https://") ? (
            <Lock className="w-3.5 h-3.5 text-emerald-500 mr-2 flex-shrink-0" />
          ) : (
            <Search className="w-3.5 h-3.5 text-gray-400 mr-2 flex-shrink-0" />
          )}
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className={`w-full bg-transparent focus:outline-none text-xs sm:text-sm ${textColor}`}
            placeholder="Search or enter website name"
          />
          {urlInput && (
            <button
              type="button"
              onClick={() => setUrlInput("")}
              className="text-gray-400 hover:text-gray-200 ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        <select
          value={searchEngine}
          onChange={(e) => setSearchEngine(e.target.value as SearchEngine)}
          title="Default External Search Engine"
          className={`text-xs rounded-lg px-2 py-1.5 focus:outline-none ${inputBg} ${textColor}`}
        >
          <option value="google">Google</option>
          <option value="duckduckgo">DuckDuckGo</option>
        </select>

        <button
          className={`p-1.5 rounded-md ${hoverBg}`}
          onClick={() => setShowBookmarks(!showBookmarks)}
          title="Bookmarks"
        >
          <Star className="w-4 h-4" />
        </button>

        <button className={`p-1.5 rounded-md ${hoverBg}`} onClick={() => createNewTab()} title="New Tab">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Bookmarks dropdown */}
      {showBookmarks && (
        <div className={`absolute top-12 right-3 w-64 ${cardBg} border ${borderColor} rounded-xl shadow-xl z-20 p-2`}>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 px-2">Bookmarks</h3>
          {bookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer ${hoverBg}`}
              onClick={() => {
                navigateToUrl(bookmark.url)
                setShowBookmarks(false)
              }}
            >
              <Globe className="w-4 h-4 flex-shrink-0 text-blue-500" />
              <span className="text-sm flex-1 truncate">{bookmark.title}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tab bar */}
      <div className={`${toolbarBg} border-b ${borderColor} px-2 py-1 flex items-center gap-1 overflow-x-auto flex-shrink-0`}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`px-3 py-1 text-xs rounded-md flex items-center whitespace-nowrap cursor-pointer transition-colors ${
              activeTabId === tab.id
                ? isDarkMode
                  ? "bg-[#2c2c2e] text-white shadow-sm"
                  : "bg-white text-gray-900 shadow-sm"
                : "text-gray-400 hover:bg-white/5"
            }`}
            onClick={() => setActiveTabId(tab.id)}
          >
            <span className="mr-2 max-w-[140px] truncate">{tab.title}</span>
            {tabs.length > 1 && (
              <button
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-gray-500/40"
                onClick={(e) => closeTab(tab.id, e)}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {!wifiEnabled ? (
          <NoInternetView />
        ) : activeTab && activeTab.url === "home" ? (
          <HomePage
            isDarkMode={isDarkMode}
            onNavigate={navigateToUrl}
            onSearch={(q) => navigateToUrl(q)}
            bookmarks={bookmarks}
            recentSearches={recentSearches}
          />
        ) : activeTab ? (
          <WebView
            tab={activeTab}
            engine={searchEngine}
            isDarkMode={isDarkMode}
            onOpenInNewTab={(url) => window.open(url, "_blank")}
            onNavigate={(url) => navigateToUrl(url)}
            onSearch={(q) => navigateToUrl(q)}
          />
        ) : null}
      </div>
    </div>
  )
}
