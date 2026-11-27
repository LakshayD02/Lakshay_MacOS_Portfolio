"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { X, Minus, ArrowRightIcon as ArrowsMaximize } from "lucide-react"
import type { AppWindow } from "@/types"
import Notes from "@/components/apps/notes"
import GitHub from "@/components/apps/github"
import Safari from "@/components/apps/safari"
import VSCode from "@/components/apps/vscode"
import FaceTime from "@/components/apps/facetime"
import Terminal from "@/components/apps/terminal"
import Mail from "@/components/apps/mail"
import YouTube from "@/components/apps/youtube"
import Spotify from "@/components/apps/spotify"
import Snake from "@/components/apps/snake"
import Weather from "@/components/apps/weather"
import Settings from "@/components/apps/settings"
import AppStore from "@/components/apps/app-store"


const componentMap: Record<string, React.ComponentType<{ isDarkMode?: boolean }>> = {
  Notes,
  GitHub,
  Safari,
  VSCode,
  FaceTime,
  Terminal,
  Mail,
  YouTube,
  Spotify,
  Snake,
  Weather,
  Settings,
  AppStore,
}

interface WindowProps {
  window: AppWindow
  isActive: boolean
  onClose: () => void
  onMinimize: () => void
  onFocus: () => void
  isDarkMode: boolean
}

export default function Window({ window, isActive, onClose, onMinimize, onFocus, isDarkMode }: WindowProps) {
  const [position, setPosition] = useState(window.position)
  const [size, setSize] = useState(window.size)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isMaximized, setIsMaximized] = useState(false)
  const [preMaximizeState, setPreMaximizeState] = useState({ position, size })
  const [isResizing, setIsResizing] = useState(false)
  const [resizeDirection, setResizeDirection] = useState<string | null>(null)
  const [resizeStartPos, setResizeStartPos] = useState({ x: 0, y: 0 })
  const [resizeStartSize, setResizeStartSize] = useState({ width: 0, height: 0 })

  const windowRef = useRef<HTMLDivElement>(null)

  const AppComponent = componentMap[window.component]

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        })
      } else if (isResizing && resizeDirection) {
        e.preventDefault()
        const dx = e.clientX - resizeStartPos.x
        const dy = e.clientY - resizeStartPos.y

        let newWidth = resizeStartSize.width
        let newHeight = resizeStartSize.height
        let newX = position.x
        let newY = position.y

        // Minimum window dimensions
        const minWidth = 300
        const minHeight = 200

        if (resizeDirection.includes("e")) {
          newWidth = Math.max(minWidth, resizeStartSize.width + dx)
        }
        if (resizeDirection.includes("s")) {
          newHeight = Math.max(minHeight, resizeStartSize.height + dy)
        }
        if (resizeDirection.includes("w")) {
          const proposedWidth = resizeStartSize.width - dx
          if (proposedWidth >= minWidth) {
            newWidth = proposedWidth
            newX = position.x + dx
          }
        }
        if (resizeDirection.includes("n")) {
          const proposedHeight = resizeStartSize.height - dy
          if (proposedHeight >= minHeight) {
            newHeight = proposedHeight
            newY = position.y + dy
          }
        }

        setSize({ width: newWidth, height: newHeight })
        if (resizeDirection.includes("w") || resizeDirection.includes("n")) {
          setPosition({ x: newX, y: newY })
        }
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setIsResizing(false)
      setResizeDirection(null)
    }

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, dragOffset, isResizing, resizeDirection, resizeStartPos, resizeStartSize, position])

  const handleTitleBarMouseDown = (e: React.MouseEvent) => {
    if (isMaximized) return

    // Prevent dragging when clicking on buttons
    if ((e.target as HTMLElement).closest(".window-controls")) {
      return
    }

    setIsDragging(true)
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    })

    onFocus()
  }

  const handleResizeMouseDown = (e: React.MouseEvent, direction: string) => {
    e.preventDefault()
    e.stopPropagation()

    setIsResizing(true)
    setResizeDirection(direction)
    setResizeStartPos({
      x: e.clientX,
      y: e.clientY,
    })
    setResizeStartSize({
      width: size.width,
      height: size.height,
    })

    onFocus()
  }

  const toggleMaximize = () => {
    if (isMaximized) {
      // Restore previous state
      setPosition(preMaximizeState.position)
      setSize(preMaximizeState.size)
    } else {
      // Save current state before maximizing
      setPreMaximizeState({ position, size })

      // Get the available space (accounting for menubar)
      const availableHeight = globalThis.window.innerHeight - 26 // 6px for menubar + 20px padding

      // Maximize
      setPosition({ x: 0, y: 26 }) // Position below menubar
      setSize({
        width: globalThis.window.innerWidth,
        height: availableHeight - 70, // Account for dock
      })
    }

    setIsMaximized(!isMaximized)
  }

  // Make minimize do the same as close
  const handleMinimize = () => {
    onClose()
  }

  const titleBarClass = isDarkMode
    ? isActive
      ? "bg-[#28282b]/95 backdrop-blur-xl border-b border-white/10"
      : "bg-[#1f1f22]/90 backdrop-blur-xl border-b border-white/5"
    : isActive
      ? "bg-[#ececec]/95 backdrop-blur-xl border-b border-black/10"
      : "bg-[#f6f6f6]/90 backdrop-blur-xl border-b border-black/5"

  const contentBgClass = isDarkMode ? "bg-[#161618]" : "bg-white"
  const textClass = isDarkMode ? (isActive ? "text-white/95" : "text-white/50") : isActive ? "text-gray-900" : "text-gray-500"

  return (
    <div
      ref={windowRef}
      className={`absolute rounded-xl overflow-hidden transition-shadow duration-200 ring-1 ${isDarkMode ? "ring-white/15" : "ring-black/15"
        } ${isActive
          ? "shadow-[0_24px_70px_rgba(0,0,0,0.55)] z-10"
          : "shadow-[0_10px_30px_rgba(0,0,0,0.28)] z-0"
        }`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
      onClick={onFocus}
    >
      {/* Title bar */}
      <div
        className={`h-9 flex items-center px-3.5 select-none ${titleBarClass}`}
        onMouseDown={handleTitleBarMouseDown}
        onDoubleClick={toggleMaximize}
      >
        <div className="window-controls group flex items-center space-x-2 mr-4">
          <button
            title="Close"
            className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors border border-black/15 ${isActive
                ? "bg-[#FF5F57] hover:bg-[#ff473e]"
                : isDarkMode
                  ? "bg-white/20 group-hover:bg-[#FF5F57]"
                  : "bg-gray-300 group-hover:bg-[#FF5F57]"
              }`}
            onClick={onClose}
          >
            <X className="w-2 h-2 text-[#4d0000] opacity-0 group-hover:opacity-100 transition-opacity stroke-[2.5]" />
          </button>
          <button
            title="Minimize"
            className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors border border-black/15 ${isActive
                ? "bg-[#FEBC2E] hover:bg-[#feb015]"
                : isDarkMode
                  ? "bg-white/20 group-hover:bg-[#FEBC2E]"
                  : "bg-gray-300 group-hover:bg-[#FEBC2E]"
              }`}
            onClick={onMinimize}
          >
            <Minus className="w-2 h-2 text-[#5c3c00] opacity-0 group-hover:opacity-100 transition-opacity stroke-[2.5]" />
          </button>
          <button
            title={isMaximized ? "Restore" : "Maximize"}
            className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors border border-black/15 ${isActive
                ? "bg-[#28C840] hover:bg-[#1db935]"
                : isDarkMode
                  ? "bg-white/20 group-hover:bg-[#28C840]"
                  : "bg-gray-300 group-hover:bg-[#28C840]"
              }`}
            onClick={toggleMaximize}
          >
            <ArrowsMaximize className="w-2 h-2 text-[#004d0a] opacity-0 group-hover:opacity-100 transition-opacity stroke-[2.5]" />
          </button>
        </div>

        <div className={`flex-1 text-center text-[13px] font-semibold tracking-tight truncate ${textClass}`}>
          {window.title}
        </div>

        <div className="w-16">{/* Spacer to balance the title */}</div>
      </div>

      {/* Window content */}
      <div className={`${contentBgClass} h-[calc(100%-2.25rem)] overflow-auto`}>
        {AppComponent ? <AppComponent isDarkMode={isDarkMode} /> : <div className="p-4">Content not available</div>}
      </div>

      {/* Resize handles */}
      {!isMaximized && (
        <>
          {/* Corner resize handles */}
          <div
            className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "nw")}
          />
          <div
            className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "ne")}
          />
          <div
            className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "sw")}
          />
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "se")}
          />

          {/* Edge resize handles */}
          <div
            className="absolute top-0 left-4 right-4 h-2 cursor-n-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "n")}
          />
          <div
            className="absolute bottom-0 left-4 right-4 h-2 cursor-s-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "s")}
          />
          <div
            className="absolute left-0 top-4 bottom-4 w-2 cursor-w-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "w")}
          />
          <div
            className="absolute right-0 top-4 bottom-4 w-2 cursor-e-resize z-20"
            onMouseDown={(e) => handleResizeMouseDown(e, "e")}
          />
        </>
      )}
    </div>
  )
}
