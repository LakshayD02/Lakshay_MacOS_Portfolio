"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Search, X, Minus, AppWindow as AppWindowIcon } from "lucide-react"
import { AppleIcon } from "@/components/icons"
import type { AppWindow } from "@/types"

interface MenubarProps {
  time: Date
  onLogout: () => void
  onSleep: () => void
  onShutdown: () => void
  onRestart: () => void
  onOpenAbout: () => void
  onOpenSettings: () => void
  onOpenAppStore: () => void
  onSpotlightClick: () => void
  onControlCenterClick: () => void
  isDarkMode: boolean
  activeWindow: { id: string; title: string } | null
  openWindows?: AppWindow[]
  onCloseWindow?: (id: string) => void
  onMinimizeWindow?: (id: string) => void
  onFocusWindow?: (id: string) => void
}

export default function Menubar({
  time,
  onLogout,
  onSleep,
  onShutdown,
  onRestart,
  onOpenAbout,
  onOpenSettings,
  onOpenAppStore,
  onSpotlightClick,
  onControlCenterClick,
  isDarkMode,
  activeWindow,
  openWindows = [],
  onCloseWindow,
  onMinimizeWindow,
  onFocusWindow,
}: MenubarProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null)
  const [isCharging, setIsCharging] = useState(false)
  const [batterySupported, setBatterySupported] = useState(true)
  const [showWifiToggle, setShowWifiToggle] = useState(false)
  const [wifiEnabled, setWifiEnabled] = useState(true)
  const menuRef = useRef<HTMLDivElement>(null)
  const wifiRef = useRef<HTMLDivElement>(null)

  const formattedTime = time.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })

  useEffect(() => {
    const getBatteryApi = async () => {
      try {
        const batteryApi = (navigator as any).getBattery?.()
          || Promise.resolve((navigator as any).battery || (navigator as any).mozBattery || (navigator as any).webkitBattery)

        const battery = await batteryApi
        if (!battery) {
          throw new Error("Battery API unsupported")
        }

        updateBatteryStatus(battery)
        battery.addEventListener("levelchange", () => updateBatteryStatus(battery))
        battery.addEventListener("chargingchange", () => updateBatteryStatus(battery))
      } catch (error) {
        setBatterySupported(false)
        setBatteryLevel(null)
        setIsCharging(false)
      }
    }

    getBatteryApi()

    // Load WiFi state from localStorage
    const savedWifi = localStorage.getItem("wifiEnabled")
    if (savedWifi !== null) {
      setWifiEnabled(savedWifi === "true")
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null)
      }

      if (
        wifiRef.current &&
        !wifiRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest(".wifi-icon")
      ) {
        setShowWifiToggle(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const updateBatteryStatus = (battery: any) => {
    if (typeof battery.level === "number") {
      setBatteryLevel(Math.round(battery.level * 100))
    }
    setIsCharging(Boolean(battery.charging))
  }

  const toggleMenu = (menuName: string) => {
    if (activeMenu === menuName) {
      setActiveMenu(null)
    } else {
      setActiveMenu(menuName)
    }
  }

  const toggleWifi = () => {
    const newState = !wifiEnabled
    setWifiEnabled(newState)
    localStorage.setItem("wifiEnabled", newState.toString())
  }

  const toggleWifiPopup = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowWifiToggle(!showWifiToggle)
  }

  const menuBgClass = isDarkMode
    ? "bg-black/45 backdrop-blur-2xl saturate-150 border-b border-white/10 shadow-sm"
    : "bg-white/45 backdrop-blur-2xl saturate-150 border-b border-black/10 shadow-sm"
  const dropdownBgClass = isDarkMode
    ? "bg-neutral-900/85 backdrop-blur-2xl saturate-150 border border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
    : "bg-white/85 backdrop-blur-2xl saturate-150 border border-black/10 shadow-[0_12px_36px_rgba(0,0,0,0.18)]"
  const textClass = isDarkMode ? "text-white/95" : "text-gray-900"
  const mutedTextClass = isDarkMode ? "text-white/50" : "text-gray-500"
  const dividerClass = isDarkMode ? "border-white/10" : "border-black/10"
  const hoverClass = isDarkMode ? "hover:bg-blue-600 hover:text-white" : "hover:bg-blue-500 hover:text-white"

  return (
    <div
      ref={menuRef}
      className={`fixed top-0 left-0 right-0 h-7 ${menuBgClass} z-50 flex items-center px-3 ${textClass} text-[13px] select-none`}
    >
      <div className="flex-1 flex items-center space-x-1">
        <button
          className={`flex items-center mr-1 px-2.5 py-0.5 rounded-[5px] transition-colors ${activeMenu === "apple" ? "bg-white/20" : "hover:bg-white/15"
            }`}
          onClick={() => toggleMenu("apple")}
        >
          <AppleIcon className="w-3.5 h-3.5" />
        </button>

        {activeMenu === "apple" && (
          <div className={`absolute top-7 left-2 ${dropdownBgClass} rounded-xl ${textClass} p-1.5 w-60 text-[13px]`}>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onOpenAbout()
              }}
            >
              About This Mac
            </button>
            <div className={`border-t ${dividerClass} my-1`}></div>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onOpenSettings()
              }}
            >
              System Settings...
            </button>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onOpenAppStore()
              }}
            >
              App Store...
            </button>
            <div className={`border-t ${dividerClass} my-1`}></div>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onSleep()
              }}
            >
              Sleep
            </button>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onRestart()
              }}
            >
              Restart...
            </button>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onShutdown()
              }}
            >
              Shut Down...
            </button>
            <div className={`border-t ${dividerClass} my-1`}></div>
            <button
              className={`w-full text-left px-3 py-1 rounded-md ${hoverClass} transition-colors`}
              onClick={() => {
                setActiveMenu(null)
                onLogout()
              }}
            >
              Log Out Lakshay...
            </button>
          </div>
        )}

        {activeWindow && (
          <div className="relative">
            <button
              className={`font-semibold px-2.5 py-0.5 rounded-[5px] transition-colors ${activeMenu === "app" ? "bg-white/20" : "hover:bg-white/15"
                }`}
              onClick={() => toggleMenu("app")}
            >
              {activeWindow.title}
            </button>

            {activeMenu === "app" && (
              <div className={`absolute top-7 left-0 ${dropdownBgClass} rounded-xl ${textClass} p-1.5 w-60 text-[13px]`}>
                <div className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${mutedTextClass}`}>
                  {activeWindow.title}
                </div>
                <div className={`border-t ${dividerClass} my-1`}></div>
                <button
                  className={`w-full text-left px-3 py-1.5 rounded-md flex items-center justify-between ${hoverClass} transition-colors group`}
                  onClick={() => {
                    onMinimizeWindow?.(activeWindow.id)
                    setActiveMenu(null)
                  }}
                >
                  <span className="flex items-center gap-2">
                    <Minus className="w-3.5 h-3.5" />
                    Minimize {activeWindow.title}
                  </span>
                  <span className={`text-xs ${mutedTextClass} group-hover:text-white/80`}>⌘M</span>
                </button>
                <button
                  className={`w-full text-left px-3 py-1.5 rounded-md flex items-center justify-between ${hoverClass} transition-colors group`}
                  onClick={() => {
                    onCloseWindow?.(activeWindow.id)
                    setActiveMenu(null)
                  }}
                >
                  <span className="flex items-center gap-2">
                    <X className="w-3.5 h-3.5" />
                    Close Window
                  </span>
                  <span className={`text-xs ${mutedTextClass} group-hover:text-white/80`}>⌘W</span>
                </button>
                <div className={`border-t ${dividerClass} my-1`}></div>
                <button
                  className="w-full text-left px-3 py-1.5 rounded-md flex items-center justify-between text-red-500 hover:bg-red-500 hover:text-white transition-colors group"
                  onClick={() => {
                    onCloseWindow?.(activeWindow.id)
                    setActiveMenu(null)
                  }}
                >
                  <span className="font-medium">Quit {activeWindow.title}</span>
                  <span className="text-xs opacity-70 group-hover:text-white">⌘Q</span>
                </button>
              </div>
            )}
          </div>
        )}

        {openWindows.length > 0 && (
          <div className="relative">
            <button
              className={`px-2.5 py-0.5 rounded-[5px] transition-colors ${activeMenu === "window" ? "bg-white/20" : "hover:bg-white/15"
                }`}
              onClick={() => toggleMenu("window")}
            >
              Window
            </button>

            {activeMenu === "window" && (
              <div className={`absolute top-7 left-0 ${dropdownBgClass} rounded-xl ${textClass} p-1.5 w-64 text-[13px]`}>
                <div className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${mutedTextClass}`}>
                  Open Apps ({openWindows.length})
                </div>
                <div className={`border-t ${dividerClass} my-1`}></div>
                {openWindows.map((win) => (
                  <div
                    key={win.id}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-md transition-colors ${isDarkMode ? "hover:bg-white/10" : "hover:bg-black/5"
                      }`}
                  >
                    <button
                      className="flex items-center gap-2 flex-1 text-left truncate"
                      onClick={() => {
                        onFocusWindow?.(win.id)
                        setActiveMenu(null)
                      }}
                    >
                      <AppWindowIcon className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                      <span className="truncate">{win.title}</span>
                      {win.minimized && (
                        <span className={`text-[10px] px-1.5 py-0.2 rounded ${isDarkMode ? "bg-white/10" : "bg-black/10"}`}>
                          Minimized
                        </span>
                      )}
                      {activeWindow?.id === win.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                      )}
                    </button>
                    <button
                      title={`Close ${win.title}`}
                      className="ml-2 p-1 rounded-full hover:bg-red-500 hover:text-white transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        onCloseWindow?.(win.id)
                        if (openWindows.length <= 1) setActiveMenu(null)
                      }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {openWindows.length > 1 && (
                  <>
                    <div className={`border-t ${dividerClass} my-1`}></div>
                    <button
                      className="w-full text-left px-3 py-1.5 rounded-md text-red-500 hover:bg-red-500 hover:text-white transition-colors font-medium"
                      onClick={() => {
                        openWindows.forEach((win) => onCloseWindow?.(win.id))
                        setActiveMenu(null)
                      }}
                    >
                      Close All Windows
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center space-x-3">
        <span className="mr-1">{batterySupported ? (batteryLevel === null ? "--" : `${batteryLevel}%`) : "N/A"}</span>
        <div className="relative">
          <div className="w-6 h-3 border border-current rounded-sm relative">
            <div className="absolute top-0 left-0 bottom-0 bg-current" style={{ width: `${batteryLevel ?? 0}%` }}></div>
            <div className="absolute -right-1 top-1/2 transform -translate-y-1/2 w-1 h-2 bg-current rounded-r-sm"></div>
            {isCharging && <div className="absolute inset-0 flex items-center justify-center text-xs">⚡</div>}
          </div>
        </div>

        <div className="relative">
          <button className="wifi-icon" onClick={toggleWifiPopup}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              {wifiEnabled ? (
                <>
                  <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                  <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                  <circle cx="12" cy="20" r="1" />
                </>
              ) : (
                <>
                  <line x1="1" y1="1" x2="23" y2="23" />
                  <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
                  <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
                  <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
                  <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                  <circle cx="12" cy="20" r="1" />
                </>
              )}
            </svg>
          </button>

          {showWifiToggle && (
            <div
              ref={wifiRef}
              className={`absolute top-6 right-0 ${dropdownBgClass} rounded-lg shadow-xl ${textClass} py-3 px-4 w-64`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">Wi-Fi</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={wifiEnabled} onChange={toggleWifi} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-500 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>
            </div>
          )}
        </div>

        <button onClick={onSpotlightClick}>
          <Search className="w-4 h-4" />
        </button>

        <button onClick={onControlCenterClick} className="flex items-center justify-center">
          <img
            src="/control-center-icon.webp"
            alt="Control Center"
            className="w-4 h-4"
            style={{
              filter: isDarkMode ? "invert(1)" : "none",
              opacity: 0.9,
            }}
          />
        </button>

        <span>{formattedTime}</span>
      </div>
    </div>
  )
}
