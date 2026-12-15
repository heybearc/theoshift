import { useEffect, useState } from 'react'
import { CHAT_EMOJI } from '@/lib/chatEmoji'

type GifChoice = { id: string; title: string; preview: string; file: string }

export function ChatComposerTools({
  disabled,
  onEmoji,
  onGif,
}: {
  disabled: boolean
  onEmoji: (emoji: string) => void
  onGif: (file: string) => void
}) {
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [gifOpen, setGifOpen] = useState(false)

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        disabled={disabled}
        aria-label="Add an emoji"
        onClick={() => {
          setGifOpen(false)
          setEmojiOpen((open) => !open)
        }}
        className="min-h-[44px] min-w-[44px] rounded-full text-xl disabled:opacity-50"
      >
        😀
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-label="Add a GIF"
        onClick={() => {
          setEmojiOpen(false)
          setGifOpen((open) => !open)
        }}
        className="min-h-[44px] rounded-full px-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
      >
        GIF
      </button>
      {emojiOpen ? (
        <div className="absolute bottom-12 left-0 z-20 grid w-72 grid-cols-8 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {CHAT_EMOJI.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="min-h-[36px] rounded text-lg hover:bg-slate-100"
              onClick={() => {
                onEmoji(emoji)
                setEmojiOpen(false)
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : null}
      {gifOpen ? <GifSearch onClose={() => setGifOpen(false)} onPick={onGif} /> : null}
    </div>
  )
}

function GifSearch({ onPick, onClose }: { onPick: (file: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [gifs, setGifs] = useState<GifChoice[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const q = query.trim()
      if (!q) {
        setGifs([])
        setError('')
        return
      }
      setBusy(true)
      setError('')
      fetch(`/api/chat/gifs?q=${encodeURIComponent(q)}`, { cache: 'no-store' })
        .then(async (response) => {
          const body = await response.json().catch(() => ({}))
          if (!response.ok || !body.success) throw new Error(body.error || 'GIF search is unavailable')
          setGifs(body.data?.gifs || [])
        })
        .catch((err: Error) => {
          setGifs([])
          setError(err.message || 'GIF search is unavailable')
        })
        .finally(() => setBusy(false))
    }, 250)
    return () => window.clearTimeout(handle)
  }, [query])

  return (
    <div className="absolute bottom-12 left-0 z-20 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <label className="block text-xs font-medium text-slate-600">
        Search GIFs
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="thanks, welcome, applause"
          className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900"
        />
      </label>
      {error ? <p className="mt-2 text-xs text-red-700">{error}</p> : null}
      {busy && gifs.length === 0 ? <p className="mt-2 text-xs text-slate-500">Searching…</p> : null}
      {!busy && query.trim() && gifs.length === 0 && !error ? (
        <p className="mt-2 text-xs text-slate-500">No GIFs match.</p>
      ) : null}
      <div className="mt-2 grid max-h-64 grid-cols-3 gap-2 overflow-y-auto">
        {gifs.map((gif) => (
          <button
            key={gif.id}
            type="button"
            title={gif.title}
            className="overflow-hidden rounded-md border border-slate-200"
            onClick={() => {
              onPick(gif.file)
              onClose()
            }}
          >
            <img src={`/api/chat/gifs/file?url=${encodeURIComponent(gif.preview)}`} alt={gif.title} className="h-20 w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}

export function ChatAttachment({ url, alt = 'GIF' }: { url?: string | null; alt?: string }) {
  if (!url) return null
  return (
    <img
      src={`/api/chat/gifs/file?url=${encodeURIComponent(url)}`}
      alt={alt}
      className="mt-2 max-h-48 rounded-md border border-gray-200"
    />
  )
}
