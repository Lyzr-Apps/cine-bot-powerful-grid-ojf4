'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TooltipProvider } from '@/components/ui/tooltip'

import {
  RiDashboardLine,
  RiPaletteLine,
  RiFilmLine,
  RiMailLine,
  RiFolderLine,
  RiImageLine,
  RiMailSendLine,
  RiDownloadLine,
  RiFullscreenLine,
  RiCloseLine,
  RiRefreshLine,
  RiSearchLine,
  RiArrowRightLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiLoader4Line,
  RiDeleteBinLine,
  RiMovieLine,
  RiFileTextLine,
  RiTimeLine,
  RiSendPlaneLine,
  RiInboxLine,
  RiExpandUpDownLine,
  RiMenuLine,
} from 'react-icons/ri'

// --- Agent IDs ---
const VISUAL_AGENT_ID = '699a54f877fba476f42da07b'
const TRAILER_AGENT_ID = '699a54f9bade9b14a87bd644'
const COORDINATOR_AGENT_ID = '699a54f9c071730635042402'
const EMAIL_AGENT_ID = '699a5509f9f218c9deafb85f'

// --- Types ---
interface LibraryItem {
  id: string
  type: 'poster' | 'set-design' | 'merchandise' | 'social' | 'script' | 'email'
  title: string
  content: Record<string, any>
  thumbnail?: string
  createdAt: string
}

interface VisualResponse {
  creative_summary?: string
  style_notes?: string
  usage_suggestions?: string
  revision_tips?: string
}

interface TrailerScene {
  scene_number?: number
  title?: string
  visual_description?: string
  dialogue_or_voiceover?: string
  duration_seconds?: number
}

interface TrailerResponse {
  concept_summary?: string
  scenes?: TrailerScene[]
  pacing_notes?: string
  music_cues?: string
  storyboard_narrative?: string
  target_audience_fit?: string
}

interface MeetingResponse {
  email_subject?: string
  email_body?: string
  recipient_suggestion?: string
  meeting_summary?: string
  follow_up_notes?: string
}

interface EmailResponse {
  status?: string
  confirmation_message?: string
  email_details?: string
  error_info?: string
}

interface ActivityEntry {
  id: string
  type: string
  message: string
  timestamp: string
}

// --- Agent Info ---
const AGENTS = [
  { id: VISUAL_AGENT_ID, name: 'Visual Content Generator', purpose: 'Posters, set designs, merchandise, social media graphics' },
  { id: TRAILER_AGENT_ID, name: 'Trailer Script Agent', purpose: 'Trailer scripts, scene breakdowns, storyboard narratives' },
  { id: COORDINATOR_AGENT_ID, name: 'Meeting Coordinator', purpose: 'Scheduling emails, meeting coordination' },
  { id: EMAIL_AGENT_ID, name: 'Email Dispatch', purpose: 'Gmail send, fetch, and reply operations' },
]

// --- Sample Data ---
const SAMPLE_VISUALS: VisualResponse = {
  creative_summary: 'A striking cinematic poster featuring a lone figure silhouetted against a vast cosmic backdrop, with deep purple and gold tones evoking mystery and grandeur. The composition uses a dramatic low-angle perspective.',
  style_notes: 'High-contrast lighting with rich purple-blue gradients. The visual employs a minimalist approach with bold typography placement area at the top third. Film grain texture adds authenticity.',
  usage_suggestions: 'Ideal for theatrical release posters, social media announcement campaigns, and press kit materials. The 16:9 variant works well for website banners and digital billboards.',
  revision_tips: 'Consider adjusting the figure scale for better text overlay. A warmer color shift could enhance emotional impact. Try adding subtle lens flare for cinematic depth.',
}

const SAMPLE_TRAILER: TrailerResponse = {
  concept_summary: 'A gripping psychological thriller trailer that opens with serene normalcy before unraveling into paranoia. The 90-second cut builds tension through contrasting imagery and an unreliable narrator voiceover.',
  scenes: [
    { scene_number: 1, title: 'The Calm', visual_description: 'Aerial shot of a quiet suburban neighborhood at dawn. Golden light filters through trees.', dialogue_or_voiceover: '"Everyone thought we were the perfect family..."', duration_seconds: 8 },
    { scene_number: 2, title: 'First Crack', visual_description: 'Close-up of a photograph being torn in half. Quick cut to a door slamming.', dialogue_or_voiceover: '"But perfection is just another word for hiding."', duration_seconds: 6 },
    { scene_number: 3, title: 'The Unraveling', visual_description: 'Rapid montage: surveillance footage, shadowed hallways, a ringing phone unanswered.', dialogue_or_voiceover: '[Sound design: heartbeat intensifying, distorted whispers]', duration_seconds: 12 },
    { scene_number: 4, title: 'The Revelation', visual_description: 'Protagonist faces the mirror. Their reflection does not match their expression. Slow zoom.', dialogue_or_voiceover: '"The truth was never what I was afraid of."', duration_seconds: 10 },
    { scene_number: 5, title: 'Title Card', visual_description: 'Smash cut to black. Title fades in with a low rumble. Release date appears.', dialogue_or_voiceover: '[Bass drop, silence, then a single whisper: "Look closer."]', duration_seconds: 6 },
  ],
  pacing_notes: 'Start slow (4-6 second cuts), accelerate to rapid 1-2 second cuts during the montage, then hold on the mirror scene for emotional weight before the title card.',
  music_cues: 'Begin with solo piano (contemplative). Layer in strings at Scene 2. Full orchestral swell at Scene 3. Cut to silence for Scene 4. Deep bass drone for the title card.',
  storyboard_narrative: 'The trailer follows a classic tension arc: establish normalcy, introduce doubt, escalate paranoia, deliver a twist that reframes everything. The mirror scene is the emotional anchor.',
  target_audience_fit: 'Adults 25-45 who enjoy psychological thrillers. The sophisticated tone avoids jump-scares in favor of atmospheric dread, appealing to fans of Gone Girl and Black Swan.',
}

const SAMPLE_MEETING: MeetingResponse = {
  email_subject: 'Production Meeting Request - CineForge Project Update',
  email_body: 'Dear Sarah,\n\nI hope this message finds you well. I would like to schedule a production meeting to discuss the current status of our visual assets and upcoming trailer timeline.\n\nProposed Time: Thursday, March 6th at 2:00 PM EST\nDuration: 45 minutes\nLocation: Virtual (link to follow)\n\nAgenda:\n- Review of poster concepts\n- Trailer script approval\n- Distribution timeline\n\nPlease let me know if this time works for you, or suggest an alternative.\n\nBest regards',
  recipient_suggestion: 'Sarah Chen - Lead Producer (sarah.chen@studiopartner.com)',
  meeting_summary: 'Production sync meeting to review visual assets and trailer timeline with lead producer. Key decisions needed on poster direction and distribution schedule.',
  follow_up_notes: 'Send calendar invite once confirmed. Prepare visual mockups for review. Have trailer script draft ready for screen share.',
}

const SAMPLE_ACTIVITIES: ActivityEntry[] = [
  { id: 'sa1', type: 'visual', message: 'Generated cinematic poster concept for "The Mirror"', timestamp: '2 hours ago' },
  { id: 'sa2', type: 'script', message: 'Created trailer script with 5 scenes for psychological thriller', timestamp: '4 hours ago' },
  { id: 'sa3', type: 'email', message: 'Drafted meeting request for production sync', timestamp: '5 hours ago' },
  { id: 'sa4', type: 'visual', message: 'Generated social media banner for film announcement', timestamp: '1 day ago' },
  { id: 'sa5', type: 'email', message: 'Sent follow-up email to distribution partner', timestamp: '1 day ago' },
]

// --- Helpers ---
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Screen type ---
type ScreenKey = 'dashboard' | 'creative' | 'trailer' | 'operations' | 'library'

// --- Sidebar Navigation ---
function SidebarNav({ active, onNavigate, mobileOpen, onCloseMobile }: {
  active: ScreenKey
  onNavigate: (s: ScreenKey) => void
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  const items: { key: ScreenKey; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine className="w-5 h-5" /> },
    { key: 'creative', label: 'Creative Studio', icon: <RiPaletteLine className="w-5 h-5" /> },
    { key: 'trailer', label: 'Trailer Workshop', icon: <RiFilmLine className="w-5 h-5" /> },
    { key: 'operations', label: 'Operations', icon: <RiMailLine className="w-5 h-5" /> },
    { key: 'library', label: 'Project Library', icon: <RiFolderLine className="w-5 h-5" /> },
  ]

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <RiMovieLine className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold tracking-tight text-foreground">CineForge AI</h1>
            <p className="text-xs text-muted-foreground">Production Command Center</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {items.map((item) => (
          <button
            key={item.key}
            onClick={() => { onNavigate(item.key); onCloseMobile() }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active === item.key ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Agents</p>
          {AGENTS.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2 py-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
              <span className="text-xs text-muted-foreground truncate">{agent.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border z-30">
        {sidebarContent}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <aside className="fixed inset-y-0 left-0 w-64 bg-card border-r border-border z-50">
            <div className="flex justify-end p-2">
              <button onClick={onCloseMobile} className="p-2 rounded-lg hover:bg-secondary">
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}

// --- Dashboard Screen ---
function DashboardScreen({ library, activities, sampleMode, onNavigate }: {
  library: LibraryItem[]
  activities: ActivityEntry[]
  sampleMode: boolean
  onNavigate: (s: ScreenKey) => void
}) {
  const recentVisuals = library.filter(i => ['poster', 'set-design', 'merchandise', 'social'].includes(i.type)).slice(0, 3)
  const recentScripts = library.filter(i => i.type === 'script').slice(0, 1)
  const recentEmails = library.filter(i => i.type === 'email').slice(0, 3)
  const displayActivities = sampleMode ? SAMPLE_ACTIVITIES : activities.slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-tight">Production Dashboard</h2>
        <p className="text-muted-foreground text-sm mt-1">Overview of your film production pipeline</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Recent Visuals */}
        <Card className="shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <RiImageLine className="w-4 h-4 text-primary" />
                Recent Visuals
              </CardTitle>
              <Badge variant="secondary" className="text-xs">{sampleMode ? 2 : recentVisuals.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {(sampleMode || recentVisuals.length > 0) ? (
              <div className="space-y-3">
                {sampleMode ? (
                  <>
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                      <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center flex-shrink-0">
                        <RiImageLine className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">Cinematic Poster - "The Mirror"</p>
                        <p className="text-xs text-muted-foreground">2 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                      <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center flex-shrink-0">
                        <RiImageLine className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">Social Media Banner</p>
                        <p className="text-xs text-muted-foreground">1 day ago</p>
                      </div>
                    </div>
                  </>
                ) : (
                  recentVisuals.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                      <div className="w-12 h-12 rounded-md overflow-hidden bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center flex-shrink-0">
                        {item.thumbnail ? (
                          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <RiImageLine className="w-5 h-5 text-primary" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.createdAt}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="text-center py-6">
                <RiImageLine className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No visuals yet</p>
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-3 text-xs" onClick={() => onNavigate('creative')}>
              <RiArrowRightLine className="w-3 h-3 mr-1" /> Go to Creative Studio
            </Button>
          </CardContent>
        </Card>

        {/* Latest Script */}
        <Card className="shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <RiFilmLine className="w-4 h-4 text-primary" />
                Latest Trailer Script
              </CardTitle>
              <Badge variant="secondary" className="text-xs">{sampleMode ? 1 : recentScripts.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {(sampleMode || recentScripts.length > 0) ? (
              <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
                <p className="text-xs font-medium">{sampleMode ? 'Psychological Thriller - "The Mirror"' : (recentScripts[0]?.title ?? 'Untitled Script')}</p>
                <p className="text-xs text-muted-foreground line-clamp-3">
                  {sampleMode ? SAMPLE_TRAILER.concept_summary : (recentScripts[0]?.content?.concept_summary ?? '')}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">{sampleMode ? '5 scenes' : `${Array.isArray(recentScripts[0]?.content?.scenes) ? recentScripts[0].content.scenes.length : 0} scenes`}</Badge>
                  <span className="text-xs text-muted-foreground">{sampleMode ? '4 hours ago' : (recentScripts[0]?.createdAt ?? '')}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <RiFilmLine className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No scripts yet</p>
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-3 text-xs" onClick={() => onNavigate('trailer')}>
              <RiArrowRightLine className="w-3 h-3 mr-1" /> Go to Trailer Workshop
            </Button>
          </CardContent>
        </Card>

        {/* Recent Communications */}
        <Card className="shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <RiMailSendLine className="w-4 h-4 text-primary" />
                Recent Communications
              </CardTitle>
              <Badge variant="secondary" className="text-xs">{sampleMode ? 1 : recentEmails.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {(sampleMode || recentEmails.length > 0) ? (
              <div className="space-y-3">
                {sampleMode ? (
                  <div className="p-3 rounded-lg bg-secondary/50 space-y-1">
                    <p className="text-xs font-medium">{SAMPLE_MEETING.email_subject}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{SAMPLE_MEETING.meeting_summary}</p>
                    <Badge variant="outline" className="text-xs mt-1">Drafted</Badge>
                  </div>
                ) : (
                  recentEmails.map((item) => (
                    <div key={item.id} className="p-3 rounded-lg bg-secondary/50 space-y-1">
                      <p className="text-xs font-medium truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{item.content?.email_subject ?? item.content?.confirmation_message ?? ''}</p>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="text-center py-6">
                <RiMailSendLine className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No communications yet</p>
              </div>
            )}
            <Button variant="ghost" size="sm" className="w-full mt-3 text-xs" onClick={() => onNavigate('operations')}>
              <RiArrowRightLine className="w-3 h-3 mr-1" /> Go to Operations
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <RiTimeLine className="w-4 h-4 text-primary" />
            Activity Feed
          </CardTitle>
        </CardHeader>
        <CardContent>
          {displayActivities.length > 0 ? (
            <div className="space-y-3">
              {displayActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {activity.type === 'visual' && <RiImageLine className="w-4 h-4 text-primary" />}
                    {activity.type === 'script' && <RiFilmLine className="w-4 h-4 text-primary" />}
                    {activity.type === 'email' && <RiMailSendLine className="w-4 h-4 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <RiTimeLine className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No activity yet. Start creating to see your production timeline.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// --- Creative Studio Screen ---
function CreativeStudioScreen({
  onSaveToLibrary,
  setActiveAgentId,
  sampleMode,
}: {
  onSaveToLibrary: (item: LibraryItem) => void
  setActiveAgentId: (id: string | null) => void
  sampleMode: boolean
}) {
  const [contentType, setContentType] = useState('poster')
  const [description, setDescription] = useState('')
  const [mood, setMood] = useState('')
  const [style, setStyle] = useState('')
  const [dimensions, setDimensions] = useState('16:9')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<VisualResponse | null>(null)
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null)

  useEffect(() => {
    if (sampleMode) {
      setResult(SAMPLE_VISUALS)
      setImageUrls([])
    } else {
      setResult(null)
      setImageUrls([])
    }
  }, [sampleMode])

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError('Please enter a creative brief description.')
      return
    }
    setLoading(true)
    setError(null)
    setResult(null)
    setImageUrls([])
    setActiveAgentId(VISUAL_AGENT_ID)

    const message = `Create a ${contentType} with the following brief: ${description}. Mood: ${mood || 'cinematic'}. Style: ${style || 'cinematic'}. Dimensions: ${dimensions}.`
    const res = await callAIAgent(message, VISUAL_AGENT_ID)

    setActiveAgentId(null)
    setLoading(false)

    if (res.success) {
      const data: VisualResponse = {
        creative_summary: res?.response?.result?.creative_summary ?? '',
        style_notes: res?.response?.result?.style_notes ?? '',
        usage_suggestions: res?.response?.result?.usage_suggestions ?? '',
        revision_tips: res?.response?.result?.revision_tips ?? '',
      }
      setResult(data)

      const files = Array.isArray(res?.module_outputs?.artifact_files) ? res.module_outputs!.artifact_files : []
      const urls = files.map((f) => f?.file_url ?? '').filter(Boolean)
      setImageUrls(urls)

      const typeMap: Record<string, LibraryItem['type']> = { poster: 'poster', 'set-design': 'set-design', merchandise: 'merchandise', social: 'social' }
      onSaveToLibrary({
        id: generateId(),
        type: typeMap[contentType] ?? 'poster',
        title: `${contentType.charAt(0).toUpperCase() + contentType.slice(1)} - ${description.slice(0, 50)}`,
        content: data,
        thumbnail: urls[0] ?? '',
        createdAt: new Date().toLocaleString(),
      })
    } else {
      setError(res?.error ?? res?.response?.message ?? 'Failed to generate visual content.')
    }
  }

  const contentTypes = [
    { value: 'poster', label: 'Poster' },
    { value: 'set-design', label: 'Set Design' },
    { value: 'merchandise', label: 'Merchandise' },
    { value: 'social', label: 'Social Visual' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-tight">Creative Studio</h2>
        <p className="text-muted-foreground text-sm mt-1">Generate production visuals with AI-powered creative tools</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel - Content Type */}
        <div className="lg:col-span-3">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Content Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {contentTypes.map((ct) => (
                <button
                  key={ct.value}
                  onClick={() => setContentType(ct.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${contentType === ct.value ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary text-foreground'}`}
                >
                  {ct.label}
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Center - Form */}
        <div className="lg:col-span-4">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Creative Brief</CardTitle>
              <CardDescription className="text-xs">Describe the visual you want to create</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="visual-desc" className="text-xs font-medium">Description *</Label>
                <Textarea
                  id="visual-desc"
                  placeholder="Describe your vision in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="mt-1"
                  disabled={loading}
                />
              </div>
              <div>
                <Label className="text-xs font-medium">Mood</Label>
                <Select value={mood} onValueChange={setMood} disabled={loading}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select mood" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Dramatic">Dramatic</SelectItem>
                    <SelectItem value="Uplifting">Uplifting</SelectItem>
                    <SelectItem value="Dark">Dark</SelectItem>
                    <SelectItem value="Mysterious">Mysterious</SelectItem>
                    <SelectItem value="Playful">Playful</SelectItem>
                    <SelectItem value="Epic">Epic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium">Style</Label>
                <Select value={style} onValueChange={setStyle} disabled={loading}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select style" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cinematic">Cinematic</SelectItem>
                    <SelectItem value="Minimalist">Minimalist</SelectItem>
                    <SelectItem value="Retro">Retro</SelectItem>
                    <SelectItem value="Modern">Modern</SelectItem>
                    <SelectItem value="Hand-drawn">Hand-drawn</SelectItem>
                    <SelectItem value="Photorealistic">Photorealistic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-medium">Dimensions</Label>
                <Select value={dimensions} onValueChange={setDimensions} disabled={loading}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                    <SelectItem value="1:1">1:1 (Square)</SelectItem>
                    <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                    <SelectItem value="4:3">4:3 (Classic)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerate} disabled={loading || !description.trim()} className="w-full">
                {loading ? (
                  <><RiLoader4Line className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
                ) : (
                  <><RiPaletteLine className="w-4 h-4 mr-2" /> Generate Visual</>
                )}
              </Button>
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-xs">
                  <RiErrorWarningLine className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <p>{error}</p>
                    <button onClick={handleGenerate} className="underline mt-1 font-medium">Retry</button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Output */}
        <div className="lg:col-span-5">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Generated Output</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <RiLoader4Line className="w-10 h-10 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">Generating your visual...</p>
                  <p className="text-xs text-muted-foreground">This may take up to a minute</p>
                </div>
              )}
              {!loading && !result && (
                <div className="text-center py-12">
                  <RiImageLine className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Your generated visuals will appear here</p>
                  <p className="text-xs text-muted-foreground mt-1">Fill out the brief and click Generate Visual</p>
                </div>
              )}
              {result && (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-4 pr-3">
                    {/* Image Display */}
                    {(imageUrls.length > 0 && imageUrls[0]) ? (
                      <div className="relative group rounded-lg overflow-hidden border border-border">
                        <img src={imageUrls[0]} alt="Generated visual" className="w-full object-cover rounded-lg" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <button onClick={() => setFullscreenImage(imageUrls[0])} className="p-2 bg-white/90 rounded-full mr-2">
                            <RiFullscreenLine className="w-4 h-4" />
                          </button>
                          <a href={imageUrls[0]} download className="p-2 bg-white/90 rounded-full" target="_blank" rel="noopener noreferrer">
                            <RiDownloadLine className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    ) : sampleMode ? (
                      <div className="w-full h-48 rounded-lg bg-gradient-to-br from-primary/20 via-accent/20 to-primary/10 flex items-center justify-center border border-border">
                        <div className="text-center">
                          <RiImageLine className="w-10 h-10 text-primary/50 mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">Sample image preview</p>
                        </div>
                      </div>
                    ) : null}

                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Creative Summary</h4>
                      <div className="text-sm text-foreground">{renderMarkdown(result.creative_summary ?? '')}</div>
                    </div>
                    <Separator />
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Style Notes</h4>
                      <div className="text-sm text-foreground">{renderMarkdown(result.style_notes ?? '')}</div>
                    </div>
                    <Separator />
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Usage Suggestions</h4>
                      <div className="text-sm text-foreground">{renderMarkdown(result.usage_suggestions ?? '')}</div>
                    </div>
                    <Separator />
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Revision Tips</h4>
                      <div className="text-sm text-foreground">{renderMarkdown(result.revision_tips ?? '')}</div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading || !description.trim()}>
                        <RiRefreshLine className="w-3 h-3 mr-1" /> Regenerate
                      </Button>
                      {imageUrls[0] && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={imageUrls[0]} download target="_blank" rel="noopener noreferrer">
                            <RiDownloadLine className="w-3 h-3 mr-1" /> Download
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fullscreen Dialog */}
      <Dialog open={!!fullscreenImage} onOpenChange={() => setFullscreenImage(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Visual Preview</DialogTitle>
          </DialogHeader>
          {fullscreenImage && (
            <img src={fullscreenImage} alt="Fullscreen visual" className="w-full rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// --- Trailer Workshop Screen ---
function TrailerWorkshopScreen({
  onSaveToLibrary,
  setActiveAgentId,
  sampleMode,
}: {
  onSaveToLibrary: (item: LibraryItem) => void
  setActiveAgentId: (id: string | null) => void
  sampleMode: boolean
}) {
  const [filmDescription, setFilmDescription] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('')
  const [keyScenes, setKeyScenes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TrailerResponse | null>(null)
  const [expandedScenes, setExpandedScenes] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (sampleMode) {
      setResult(SAMPLE_TRAILER)
      setExpandedScenes(new Set([1]))
    } else {
      setResult(null)
      setExpandedScenes(new Set())
    }
  }, [sampleMode])

  const handleGenerate = async () => {
    if (!filmDescription.trim()) {
      setError('Please enter a film description.')
      return
    }
    setLoading(true)
    setError(null)
    setResult(null)
    setActiveAgentId(TRAILER_AGENT_ID)

    const message = `Create a trailer script for: ${filmDescription}. Target audience: ${audience || 'general audience'}. Tone: ${tone || 'dramatic'}. Key scenes to include: ${keyScenes || 'use creative judgment'}.`
    const res = await callAIAgent(message, TRAILER_AGENT_ID)

    setActiveAgentId(null)
    setLoading(false)

    if (res.success) {
      const rawScenes = Array.isArray(res?.response?.result?.scenes) ? res.response.result.scenes : []
      const data: TrailerResponse = {
        concept_summary: res?.response?.result?.concept_summary ?? '',
        scenes: rawScenes,
        pacing_notes: res?.response?.result?.pacing_notes ?? '',
        music_cues: res?.response?.result?.music_cues ?? '',
        storyboard_narrative: res?.response?.result?.storyboard_narrative ?? '',
        target_audience_fit: res?.response?.result?.target_audience_fit ?? '',
      }
      setResult(data)
      if (rawScenes.length > 0) {
        setExpandedScenes(new Set([rawScenes[0]?.scene_number ?? 0]))
      }

      onSaveToLibrary({
        id: generateId(),
        type: 'script',
        title: `Trailer Script - ${filmDescription.slice(0, 50)}`,
        content: data,
        createdAt: new Date().toLocaleString(),
      })
    } else {
      setError(res?.error ?? res?.response?.message ?? 'Failed to generate trailer script.')
    }
  }

  const toggleScene = (sceneNum: number) => {
    setExpandedScenes((prev) => {
      const next = new Set(prev)
      if (next.has(sceneNum)) next.delete(sceneNum)
      else next.add(sceneNum)
      return next
    })
  }

  const scenes = Array.isArray(result?.scenes) ? result!.scenes : []
  const totalDuration = scenes.reduce((acc, s) => acc + (s?.duration_seconds ?? 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-tight">Trailer Workshop</h2>
        <p className="text-muted-foreground text-sm mt-1">Craft compelling trailer scripts with scene-by-scene breakdowns</p>
      </div>

      {/* Input Form */}
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Film Concept</CardTitle>
          <CardDescription className="text-xs">Describe your film to generate a trailer script</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="film-desc" className="text-xs font-medium">Film Description *</Label>
              <Textarea
                id="film-desc"
                placeholder="Describe the film's plot, characters, and setting..."
                value={filmDescription}
                onChange={(e) => setFilmDescription(e.target.value)}
                rows={3}
                className="mt-1"
                disabled={loading}
              />
            </div>
            <div>
              <Label className="text-xs font-medium">Target Audience</Label>
              <Select value={audience} onValueChange={setAudience} disabled={loading}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select audience" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="General audience">General Audience</SelectItem>
                  <SelectItem value="Young adults 18-25">Young Adults (18-25)</SelectItem>
                  <SelectItem value="Adults 25-45">Adults (25-45)</SelectItem>
                  <SelectItem value="Family">Family</SelectItem>
                  <SelectItem value="Film enthusiasts">Film Enthusiasts</SelectItem>
                  <SelectItem value="International">International</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium">Tone</Label>
              <Select value={tone} onValueChange={setTone} disabled={loading}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select tone" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Suspenseful">Suspenseful</SelectItem>
                  <SelectItem value="Emotional">Emotional</SelectItem>
                  <SelectItem value="Action-packed">Action-packed</SelectItem>
                  <SelectItem value="Comedic">Comedic</SelectItem>
                  <SelectItem value="Dramatic">Dramatic</SelectItem>
                  <SelectItem value="Mysterious">Mysterious</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="key-scenes" className="text-xs font-medium">Key Scenes (optional)</Label>
              <Textarea
                id="key-scenes"
                placeholder="Describe specific scenes or moments you want included..."
                value={keyScenes}
                onChange={(e) => setKeyScenes(e.target.value)}
                rows={2}
                className="mt-1"
                disabled={loading}
              />
            </div>
          </div>
          <Button onClick={handleGenerate} disabled={loading || !filmDescription.trim()} className="mt-4">
            {loading ? (
              <><RiLoader4Line className="w-4 h-4 mr-2 animate-spin" /> Generating Script...</>
            ) : (
              <><RiFilmLine className="w-4 h-4 mr-2" /> Generate Trailer Script</>
            )}
          </Button>
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-xs mt-4">
              <RiErrorWarningLine className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p>{error}</p>
                <button onClick={handleGenerate} className="underline mt-1 font-medium">Retry</button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <RiLoader4Line className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Crafting your trailer script...</p>
          <p className="text-xs text-muted-foreground">Building scenes and pacing notes</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !result && (
        <Card className="shadow-md">
          <CardContent className="py-12">
            <div className="text-center">
              <RiFilmLine className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Your trailer script will appear here</p>
              <p className="text-xs text-muted-foreground mt-1">Describe your film concept above to get started</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {!loading && result && (
        <div className="space-y-4">
          {/* Concept Summary */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Concept Summary</CardTitle>
                {scenes.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{scenes.length} scenes</Badge>
                    <Badge variant="outline" className="text-xs">{totalDuration}s total</Badge>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm" contentEditable suppressContentEditableWarning>
                {renderMarkdown(result.concept_summary ?? '')}
              </div>
            </CardContent>
          </Card>

          {/* Scenes */}
          {scenes.length > 0 && (
            <Card className="shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Scenes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {scenes.map((scene, idx) => {
                  const sceneNum = scene?.scene_number ?? idx
                  const isOpen = expandedScenes.has(sceneNum)
                  return (
                    <Collapsible key={idx} open={isOpen} onOpenChange={() => toggleScene(sceneNum)}>
                      <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors text-left">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                              {scene?.scene_number ?? idx + 1}
                            </div>
                            <span className="text-sm font-medium">{scene?.title ?? `Scene ${idx + 1}`}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">{scene?.duration_seconds ?? 0}s</Badge>
                            <RiExpandUpDownLine className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="p-4 ml-10 space-y-3 border-l-2 border-primary/20">
                          <div>
                            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Visual Description</h5>
                            <p className="text-sm" contentEditable suppressContentEditableWarning>{scene?.visual_description ?? ''}</p>
                          </div>
                          <div>
                            <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Dialogue / Voiceover</h5>
                            <p className="text-sm italic" contentEditable suppressContentEditableWarning>{scene?.dialogue_or_voiceover ?? ''}</p>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  )
                })}
              </CardContent>
            </Card>
          )}

          {/* Pacing & Music */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Pacing Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm" contentEditable suppressContentEditableWarning>
                  {renderMarkdown(result.pacing_notes ?? '')}
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Music Cues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm" contentEditable suppressContentEditableWarning>
                  {renderMarkdown(result.music_cues ?? '')}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Storyboard Narrative</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm" contentEditable suppressContentEditableWarning>
                {renderMarkdown(result.storyboard_narrative ?? '')}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Target Audience Fit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm" contentEditable suppressContentEditableWarning>
                {renderMarkdown(result.target_audience_fit ?? '')}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// --- Operations Hub Screen ---
function OperationsScreen({
  onSaveToLibrary,
  setActiveAgentId,
  sampleMode,
}: {
  onSaveToLibrary: (item: LibraryItem) => void
  setActiveAgentId: (id: string | null) => void
  sampleMode: boolean
}) {
  const [meetingForm, setMeetingForm] = useState({ who: '', when: '', purpose: '' })
  const [meetingLoading, setMeetingLoading] = useState(false)
  const [meetingError, setMeetingError] = useState<string | null>(null)
  const [meetingResult, setMeetingResult] = useState<MeetingResponse | null>(null)

  const [emailForm, setEmailForm] = useState({ to: '', subject: '', body: '' })
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [emailResult, setEmailResult] = useState<EmailResponse | null>(null)

  const [fetchingEmails, setFetchingEmails] = useState(false)
  const [fetchEmailError, setFetchEmailError] = useState<string | null>(null)
  const [fetchedEmails, setFetchedEmails] = useState<EmailResponse | null>(null)

  useEffect(() => {
    if (sampleMode) {
      setMeetingResult(SAMPLE_MEETING)
      setEmailForm({
        to: 'sarah.chen@studiopartner.com',
        subject: SAMPLE_MEETING.email_subject ?? '',
        body: SAMPLE_MEETING.email_body ?? '',
      })
    } else {
      setMeetingResult(null)
      setEmailForm({ to: '', subject: '', body: '' })
    }
  }, [sampleMode])

  const handleDraftCommunication = async () => {
    if (!meetingForm.who.trim() || !meetingForm.purpose.trim()) {
      setMeetingError('Please fill in the stakeholder name and purpose.')
      return
    }
    setMeetingLoading(true)
    setMeetingError(null)
    setMeetingResult(null)
    setActiveAgentId(COORDINATOR_AGENT_ID)

    const message = `Draft a scheduling email for a meeting with ${meetingForm.who} on ${meetingForm.when || 'a suitable date'} regarding ${meetingForm.purpose}.`
    const res = await callAIAgent(message, COORDINATOR_AGENT_ID)

    setActiveAgentId(null)
    setMeetingLoading(false)

    if (res.success) {
      const data: MeetingResponse = {
        email_subject: res?.response?.result?.email_subject ?? '',
        email_body: res?.response?.result?.email_body ?? '',
        recipient_suggestion: res?.response?.result?.recipient_suggestion ?? '',
        meeting_summary: res?.response?.result?.meeting_summary ?? '',
        follow_up_notes: res?.response?.result?.follow_up_notes ?? '',
      }
      setMeetingResult(data)
      setEmailForm((prev) => ({
        ...prev,
        subject: data.email_subject ?? prev.subject,
        body: data.email_body ?? prev.body,
      }))

      onSaveToLibrary({
        id: generateId(),
        type: 'email',
        title: `Meeting Draft - ${meetingForm.who}`,
        content: data,
        createdAt: new Date().toLocaleString(),
      })
    } else {
      setMeetingError(res?.error ?? res?.response?.message ?? 'Failed to draft communication.')
    }
  }

  const handleSendEmail = async () => {
    if (!emailForm.to.trim() || !emailForm.subject.trim() || !emailForm.body.trim()) {
      setEmailError('Please fill in recipient email, subject, and body.')
      return
    }
    setEmailLoading(true)
    setEmailError(null)
    setEmailResult(null)
    setActiveAgentId(EMAIL_AGENT_ID)

    const message = `Send an email to ${emailForm.to} with subject: ${emailForm.subject} and body: ${emailForm.body}`
    const res = await callAIAgent(message, EMAIL_AGENT_ID)

    setActiveAgentId(null)
    setEmailLoading(false)

    if (res.success) {
      const data: EmailResponse = {
        status: res?.response?.result?.status ?? '',
        confirmation_message: res?.response?.result?.confirmation_message ?? '',
        email_details: res?.response?.result?.email_details ?? '',
        error_info: res?.response?.result?.error_info ?? '',
      }
      setEmailResult(data)
    } else {
      setEmailError(res?.error ?? res?.response?.message ?? 'Failed to send email.')
    }
  }

  const handleFetchEmails = async () => {
    setFetchingEmails(true)
    setFetchEmailError(null)
    setFetchedEmails(null)
    setActiveAgentId(EMAIL_AGENT_ID)

    const res = await callAIAgent('Fetch my recent emails from Gmail', EMAIL_AGENT_ID)

    setActiveAgentId(null)
    setFetchingEmails(false)

    if (res.success) {
      const data: EmailResponse = {
        status: res?.response?.result?.status ?? '',
        confirmation_message: res?.response?.result?.confirmation_message ?? '',
        email_details: res?.response?.result?.email_details ?? '',
        error_info: res?.response?.result?.error_info ?? '',
      }
      setFetchedEmails(data)
    } else {
      setFetchEmailError(res?.error ?? res?.response?.message ?? 'Failed to fetch emails.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-tight">Operations Hub</h2>
        <p className="text-muted-foreground text-sm mt-1">Coordinate meetings and manage email communications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT - Meeting Request Form */}
        <div className="space-y-4">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <RiTimeLine className="w-4 h-4 text-primary" />
                Schedule Meeting
              </CardTitle>
              <CardDescription className="text-xs">Draft a meeting request for production stakeholders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="meeting-who" className="text-xs font-medium">Who *</Label>
                <Input
                  id="meeting-who"
                  placeholder="Stakeholder name / role"
                  value={meetingForm.who}
                  onChange={(e) => setMeetingForm((prev) => ({ ...prev, who: e.target.value }))}
                  disabled={meetingLoading}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="meeting-when" className="text-xs font-medium">When</Label>
                <Input
                  id="meeting-when"
                  type="datetime-local"
                  value={meetingForm.when}
                  onChange={(e) => setMeetingForm((prev) => ({ ...prev, when: e.target.value }))}
                  disabled={meetingLoading}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="meeting-purpose" className="text-xs font-medium">Purpose *</Label>
                <Textarea
                  id="meeting-purpose"
                  placeholder="What is the meeting about?"
                  value={meetingForm.purpose}
                  onChange={(e) => setMeetingForm((prev) => ({ ...prev, purpose: e.target.value }))}
                  rows={3}
                  disabled={meetingLoading}
                  className="mt-1"
                />
              </div>
              <Button onClick={handleDraftCommunication} disabled={meetingLoading || !meetingForm.who.trim() || !meetingForm.purpose.trim()} className="w-full">
                {meetingLoading ? (
                  <><RiLoader4Line className="w-4 h-4 mr-2 animate-spin" /> Drafting...</>
                ) : (
                  <><RiFileTextLine className="w-4 h-4 mr-2" /> Draft Communication</>
                )}
              </Button>
              {meetingError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-xs">
                  <RiErrorWarningLine className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <p>{meetingError}</p>
                    <button onClick={handleDraftCommunication} className="underline mt-1 font-medium">Retry</button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT - Review Panel */}
        <div className="space-y-4">
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <RiMailLine className="w-4 h-4 text-primary" />
                Draft Review
              </CardTitle>
            </CardHeader>
            <CardContent>
              {meetingLoading && (
                <div className="flex flex-col items-center justify-center py-8 space-y-3">
                  <RiLoader4Line className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">Drafting communication...</p>
                </div>
              )}
              {!meetingLoading && !meetingResult && (
                <div className="text-center py-8">
                  <RiMailLine className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Draft a meeting request to see the result here</p>
                </div>
              )}
              {!meetingLoading && meetingResult && (
                <ScrollArea className="h-[320px]">
                  <div className="space-y-4 pr-3">
                    <div>
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Email Subject</h5>
                      <p className="text-sm font-medium">{meetingResult.email_subject ?? ''}</p>
                    </div>
                    <Separator />
                    <div>
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Email Body</h5>
                      <div className="text-sm">{renderMarkdown(meetingResult.email_body ?? '')}</div>
                    </div>
                    <Separator />
                    <div>
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Recipient Suggestion</h5>
                      <p className="text-sm">{meetingResult.recipient_suggestion ?? ''}</p>
                    </div>
                    <Separator />
                    <div>
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Meeting Summary</h5>
                      <div className="text-sm">{renderMarkdown(meetingResult.meeting_summary ?? '')}</div>
                    </div>
                    <Separator />
                    <div>
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Follow-up Notes</h5>
                      <div className="text-sm">{renderMarkdown(meetingResult.follow_up_notes ?? '')}</div>
                    </div>
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Send Email Section */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <RiSendPlaneLine className="w-4 h-4 text-primary" />
                Send Email
              </CardTitle>
              <CardDescription className="text-xs">Send via Gmail using the Email Dispatch agent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="email-to" className="text-xs font-medium">Recipient Email *</Label>
                <Input
                  id="email-to"
                  type="email"
                  placeholder="recipient@example.com"
                  value={emailForm.to}
                  onChange={(e) => setEmailForm((prev) => ({ ...prev, to: e.target.value }))}
                  disabled={emailLoading}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email-subject" className="text-xs font-medium">Subject *</Label>
                <Input
                  id="email-subject"
                  placeholder="Email subject"
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm((prev) => ({ ...prev, subject: e.target.value }))}
                  disabled={emailLoading}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email-body" className="text-xs font-medium">Message Body *</Label>
                <Textarea
                  id="email-body"
                  placeholder="Type your message here..."
                  value={emailForm.body}
                  onChange={(e) => setEmailForm((prev) => ({ ...prev, body: e.target.value }))}
                  rows={5}
                  disabled={emailLoading}
                  className="mt-1"
                />
              </div>
              <Button onClick={handleSendEmail} disabled={emailLoading || !emailForm.to.trim() || !emailForm.subject.trim() || !emailForm.body.trim()} className="w-full">
                {emailLoading ? (
                  <><RiLoader4Line className="w-4 h-4 mr-2 animate-spin" /> Sending...</>
                ) : (
                  <><RiSendPlaneLine className="w-4 h-4 mr-2" /> Send Email</>
                )}
              </Button>
              {emailError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-xs">
                  <RiErrorWarningLine className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <p>{emailError}</p>
                    <button onClick={handleSendEmail} className="underline mt-1 font-medium">Retry</button>
                  </div>
                </div>
              )}
              {emailResult && (
                <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
                  <div className="flex items-center gap-2">
                    <RiCheckLine className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">Status: {emailResult.status ?? 'Unknown'}</span>
                  </div>
                  {emailResult.confirmation_message && (
                    <p className="text-xs text-muted-foreground">{emailResult.confirmation_message}</p>
                  )}
                  {emailResult.email_details && (
                    <div className="text-xs">{renderMarkdown(emailResult.email_details)}</div>
                  )}
                  {emailResult.error_info && emailResult.error_info.trim() !== '' && (
                    <p className="text-xs text-destructive">{emailResult.error_info}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fetch Emails Section */}
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <RiInboxLine className="w-4 h-4 text-primary" />
              Fetched Emails
            </CardTitle>
            <Button variant="outline" size="sm" onClick={handleFetchEmails} disabled={fetchingEmails}>
              {fetchingEmails ? (
                <><RiLoader4Line className="w-3 h-3 mr-1 animate-spin" /> Fetching...</>
              ) : (
                <><RiInboxLine className="w-3 h-3 mr-1" /> Fetch Emails</>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {fetchingEmails && (
            <div className="flex flex-col items-center justify-center py-8 space-y-3">
              <RiLoader4Line className="w-8 h-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Fetching your emails...</p>
            </div>
          )}
          {fetchEmailError && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-xs">
              <RiErrorWarningLine className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <p>{fetchEmailError}</p>
                <button onClick={handleFetchEmails} className="underline mt-1 font-medium">Retry</button>
              </div>
            </div>
          )}
          {!fetchingEmails && !fetchedEmails && !fetchEmailError && (
            <div className="text-center py-8">
              <RiInboxLine className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Click "Fetch Emails" to retrieve your recent Gmail messages</p>
            </div>
          )}
          {!fetchingEmails && fetchedEmails && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">{fetchedEmails.status ?? 'Unknown'}</Badge>
                {fetchedEmails.confirmation_message && (
                  <span className="text-xs text-muted-foreground">{fetchedEmails.confirmation_message}</span>
                )}
              </div>
              {fetchedEmails.email_details && (
                <div className="p-3 rounded-lg bg-secondary/50 text-sm">
                  {renderMarkdown(fetchedEmails.email_details)}
                </div>
              )}
              {fetchedEmails.error_info && fetchedEmails.error_info.trim() !== '' && (
                <p className="text-xs text-destructive">{fetchedEmails.error_info}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// --- Project Library Screen ---
function ProjectLibraryScreen({ library, onDelete }: {
  library: LibraryItem[]
  onDelete: (id: string) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null)

  const typeLabels: Record<string, string> = {
    all: 'All',
    poster: 'Posters',
    'set-design': 'Set Designs',
    merchandise: 'Merchandise',
    social: 'Social',
    script: 'Scripts',
    email: 'Emails',
  }

  const filtered = library.filter((item) => {
    const matchesTab = activeTab === 'all' || item.type === activeTab
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-tight">Project Library</h2>
        <p className="text-muted-foreground text-sm mt-1">Browse and manage all generated production content</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search library..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap h-auto gap-1">
          {Object.entries(typeLabels).map(([key, label]) => (
            <TabsTrigger key={key} value={key} className="text-xs">{label}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {filtered.length === 0 ? (
            <Card className="shadow-md">
              <CardContent className="py-12">
                <div className="text-center">
                  <RiFolderLine className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    {library.length === 0 ? 'Your library is empty. Start creating content to build your collection.' : 'No items match your filter.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <Card key={item.id} className="shadow-md hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => setSelectedItem(item)}>
                  <div className="h-36 rounded-t-lg bg-gradient-to-br from-primary/10 via-accent/10 to-secondary overflow-hidden relative">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {item.type === 'script' && <RiFilmLine className="w-10 h-10 text-primary/30" />}
                        {item.type === 'email' && <RiMailLine className="w-10 h-10 text-primary/30" />}
                        {['poster', 'set-design', 'merchandise', 'social'].includes(item.type) && <RiImageLine className="w-10 h-10 text-primary/30" />}
                      </div>
                    )}
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(item.id) }}
                        className="p-1.5 bg-white/90 rounded-full hover:bg-destructive/10"
                      >
                        <RiDeleteBinLine className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    </div>
                  </div>
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.createdAt}</p>
                      </div>
                      <Badge variant="outline" className="text-xs flex-shrink-0">{typeLabels[item.type] ?? item.type}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">{selectedItem?.title ?? 'Details'}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              {selectedItem.thumbnail && (
                <img src={selectedItem.thumbnail} alt={selectedItem.title} className="w-full rounded-lg" />
              )}
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{typeLabels[selectedItem.type] ?? selectedItem.type}</Badge>
                <span className="text-xs text-muted-foreground">{selectedItem.createdAt}</span>
              </div>
              <Separator />
              <div className="space-y-3">
                {Object.entries(selectedItem.content).map(([key, value]) => {
                  if (!value) return null
                  if (Array.isArray(value)) {
                    return (
                      <div key={key}>
                        <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{key.replace(/_/g, ' ')}</h5>
                        <div className="space-y-2">
                          {value.map((arrItem: any, idx: number) => (
                            <div key={idx} className="p-2 rounded-lg bg-secondary/50 text-sm">
                              {typeof arrItem === 'object' && arrItem !== null ? (
                                <div className="space-y-1">
                                  {Object.entries(arrItem).map(([k, v]) => (
                                    <p key={k}><span className="font-medium">{k.replace(/_/g, ' ')}:</span> {String(v ?? '')}</p>
                                  ))}
                                </div>
                              ) : String(arrItem)}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  }
                  return (
                    <div key={key}>
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{key.replace(/_/g, ' ')}</h5>
                      <div className="text-sm">{renderMarkdown(String(value))}</div>
                    </div>
                  )
                })}
              </div>
              {selectedItem.thumbnail && (
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href={selectedItem.thumbnail} download target="_blank" rel="noopener noreferrer">
                      <RiDownloadLine className="w-3 h-3 mr-1" /> Download
                    </a>
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// --- Main Page ---
export default function Page() {
  const [activeScreen, setActiveScreen] = useState<ScreenKey>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [projectLibrary, setProjectLibrary] = useState<LibraryItem[]>([])
  const [activities, setActivities] = useState<ActivityEntry[]>([])

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cineforge_library')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setProjectLibrary(parsed)
      }
    } catch { /* ignore */ }
    try {
      const savedActs = localStorage.getItem('cineforge_activities')
      if (savedActs) {
        const parsed = JSON.parse(savedActs)
        if (Array.isArray(parsed)) setActivities(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  // Persist library
  useEffect(() => {
    try { localStorage.setItem('cineforge_library', JSON.stringify(projectLibrary)) } catch { /* ignore */ }
  }, [projectLibrary])

  useEffect(() => {
    try { localStorage.setItem('cineforge_activities', JSON.stringify(activities)) } catch { /* ignore */ }
  }, [activities])

  const addToLibrary = useCallback((item: LibraryItem) => {
    setProjectLibrary((prev) => [item, ...prev])
    const typeNames: Record<string, string> = { poster: 'visual', 'set-design': 'visual', merchandise: 'visual', social: 'visual', script: 'script', email: 'email' }
    setActivities((prev) => [{
      id: generateId(),
      type: typeNames[item.type] ?? 'visual',
      message: `Created: ${item.title}`,
      timestamp: 'Just now',
    }, ...prev.slice(0, 49)])
  }, [])

  const deleteFromLibrary = useCallback((id: string) => {
    setProjectLibrary((prev) => prev.filter((item) => item.id !== id))
  }, [])

  return (
    <ErrorBoundary>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <SidebarNav
            active={activeScreen}
            onNavigate={setActiveScreen}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <div className="lg:pl-64">
            {/* Top bar */}
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-secondary">
                    <RiMenuLine className="w-5 h-5" />
                  </button>
                  <div className="lg:hidden flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                      <RiMovieLine className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <span className="font-serif font-bold text-sm">CineForge AI</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {activeAgentId && (
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10">
                      <RiLoader4Line className="w-3.5 h-3.5 text-primary animate-spin" />
                      <span className="text-xs font-medium text-primary">
                        {AGENTS.find(a => a.id === activeAgentId)?.name ?? 'Agent'} working...
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                    <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
                  </div>
                </div>
              </div>
            </header>

            {/* Screen Content */}
            <main className="p-4 sm:p-6 max-w-7xl mx-auto">
              {activeScreen === 'dashboard' && (
                <DashboardScreen
                  library={projectLibrary}
                  activities={activities}
                  sampleMode={sampleMode}
                  onNavigate={setActiveScreen}
                />
              )}
              {activeScreen === 'creative' && (
                <CreativeStudioScreen
                  onSaveToLibrary={addToLibrary}
                  setActiveAgentId={setActiveAgentId}
                  sampleMode={sampleMode}
                />
              )}
              {activeScreen === 'trailer' && (
                <TrailerWorkshopScreen
                  onSaveToLibrary={addToLibrary}
                  setActiveAgentId={setActiveAgentId}
                  sampleMode={sampleMode}
                />
              )}
              {activeScreen === 'operations' && (
                <OperationsScreen
                  onSaveToLibrary={addToLibrary}
                  setActiveAgentId={setActiveAgentId}
                  sampleMode={sampleMode}
                />
              )}
              {activeScreen === 'library' && (
                <ProjectLibraryScreen
                  library={projectLibrary}
                  onDelete={deleteFromLibrary}
                />
              )}
            </main>
          </div>
        </div>
      </TooltipProvider>
    </ErrorBoundary>
  )
}
