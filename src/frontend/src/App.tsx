import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/sonner";
import {
  Bell,
  Loader2,
  MousePointerClick,
  Plus,
  Search,
  Trash2,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  useCreateButton,
  useDeleteButton,
  useIncrementButton,
  useListButtons,
} from "./hooks/useQueries";

function formatLastClicked(lastClicked: bigint): string {
  if (lastClicked === 0n) return "Never";
  const ms = Number(lastClicked / 1_000_000n);
  if (ms <= 0) return "Never";
  const d = new Date(ms);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function generateId(): string {
  return `btn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const NAV_LINKS = ["Dashboard", "Projects", "Reports", "Settings", "Help"];

const SAMPLE_BUTTONS = [
  {
    id: "sample_1",
    name: "Morning Coffee",
    count: 42,
    lastClicked: BigInt(Date.now() - 3600000) * 1_000_000n,
  },
  {
    id: "sample_2",
    name: "Daily Standup",
    count: 18,
    lastClicked: BigInt(Date.now() - 86400000) * 1_000_000n,
  },
  {
    id: "sample_3",
    name: "Code Review",
    count: 97,
    lastClicked: BigInt(Date.now() - 7200000) * 1_000_000n,
  },
];

export default function App() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [clickingId, setClickingId] = useState<string | null>(null);
  const [popCounts, setPopCounts] = useState<Record<string, number>>({});

  const { data: buttons = [], isLoading } = useListButtons();
  const createMutation = useCreateButton();
  const incrementMutation = useIncrementButton();
  const deleteMutation = useDeleteButton();

  const displayButtons =
    buttons.length === 0 && !isLoading ? SAMPLE_BUTTONS : buttons;

  const filtered = displayButtons.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAddButton = useCallback(async () => {
    const name = newName.trim();
    if (!name) return;
    try {
      await createMutation.mutateAsync({ id: generateId(), name });
      toast.success(`"${name}" button created!`);
      setNewName("");
      setAddOpen(false);
    } catch {
      toast.error("Failed to create button.");
    }
  }, [newName, createMutation]);

  const handleClick = useCallback(
    async (id: string, name: string) => {
      if (clickingId === id) return;
      setClickingId(id);
      setPopCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
      try {
        await incrementMutation.mutateAsync(id);
      } catch {
        toast.error(`Failed to click "${name}"`);
      } finally {
        setClickingId(null);
      }
    },
    [clickingId, incrementMutation],
  );

  const handleDelete = useCallback(
    async (id: string, name: string) => {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success(`"${name}" deleted.`);
      } catch {
        toast.error(`Failed to delete "${name}"`);
      }
    },
    [deleteMutation],
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster />

      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight text-foreground">
              QuickClicker
            </span>
          </div>

          <nav
            className="hidden md:flex items-center gap-1 flex-1"
            data-ocid="nav.panel"
          >
            {NAV_LINKS.map((link) => (
              <button
                type="button"
                key={link}
                data-ocid={`nav.${link.toLowerCase()}.link`}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors relative ${
                  link === "Dashboard"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
              >
                {link}
                {link === "Dashboard" && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full" />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              className="p-2 text-muted-foreground hover:text-foreground rounded-md hover:bg-accent transition-colors"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="relative p-2 text-muted-foreground hover:text-foreground rounded-md hover:bg-accent transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <Avatar className="w-8 h-8">
              <AvatarFallback className="text-xs font-semibold bg-primary text-primary-foreground">
                JD
              </AvatarFallback>
            </Avatar>
            <span className="hidden sm:block text-sm font-medium text-foreground">
              John Doe
            </span>
          </div>
        </div>
      </header>

      {/* Hero strip */}
      <div className="bg-gradient-to-r from-[oklch(0.95_0.025_240)] to-[oklch(0.97_0.015_240)] border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              My Click Buttons
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {filtered.length} button{filtered.length !== 1 ? "s" : ""} · Click
              to count
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              data-ocid="buttons.add_button"
              onClick={() => setAddOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add New Button
            </Button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-ocid="buttons.search_input"
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-full sm:w-48 bg-card"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        {isLoading ? (
          <div
            data-ocid="buttons.loading_state"
            className="flex items-center justify-center py-24"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            data-ocid="buttons.empty_state"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <MousePointerClick className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-semibold text-foreground">
              No buttons found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Try a different search or add a new button.
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((btn, idx) => (
                <ClickButtonCard
                  key={btn.id}
                  name={btn.name}
                  count={btn.count}
                  lastClicked={btn.lastClicked}
                  isClicking={clickingId === btn.id}
                  popKey={popCounts[btn.id] ?? 0}
                  index={idx + 1}
                  onIncrement={() => handleClick(btn.id, btn.name)}
                  onDelete={() => handleDelete(btn.id, btn.name)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            QuickClicker © {new Date().getFullYear()} | Terms | Privacy | Help
          </span>
          <span>
            Built with <span className="text-destructive">♥</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </footer>

      {/* Add Button Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent data-ocid="buttons.dialog" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Add New Button
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-1.5">
            <Label htmlFor="new-button-name" className="text-sm font-medium">
              Button Name
            </Label>
            <Input
              id="new-button-name"
              data-ocid="buttons.input"
              placeholder="e.g. Morning Coffee"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddButton()}
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              data-ocid="buttons.cancel_button"
              variant="outline"
              onClick={() => {
                setAddOpen(false);
                setNewName("");
              }}
            >
              Cancel
            </Button>
            <Button
              data-ocid="buttons.submit_button"
              onClick={handleAddButton}
              disabled={!newName.trim() || createMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating…
                </>
              ) : (
                <>Create Button</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface CardProps {
  name: string;
  count: number;
  lastClicked: bigint;
  isClicking: boolean;
  popKey: number;
  index: number;
  onIncrement: () => void;
  onDelete: () => void;
}

function ClickButtonCard({
  name,
  count,
  lastClicked,
  isClicking,
  popKey,
  index,
  onIncrement,
  onDelete,
}: CardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: -8 }}
      transition={{ duration: 0.2 }}
      data-ocid={`buttons.item.${index}`}
      className="group bg-card border border-border rounded-xl shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-200 flex flex-col items-center p-6 relative"
    >
      <button
        type="button"
        data-ocid={`buttons.delete_button.${index}`}
        onClick={onDelete}
        className="absolute top-3 right-3 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
        aria-label={`Delete ${name}`}
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <h3 className="text-base font-semibold text-foreground text-center leading-tight mb-4 px-6">
        {name}
      </h3>

      <motion.div
        key={`count-${popKey}`}
        animate={popKey > 0 ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="text-5xl font-extrabold text-foreground tabular-nums mb-5"
        aria-live="polite"
        aria-label={`${count} clicks`}
      >
        {count.toLocaleString()}
      </motion.div>

      <Button
        data-ocid={`buttons.primary_button.${index}`}
        onClick={onIncrement}
        disabled={isClicking}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-lg gap-2 transition-transform active:scale-95"
      >
        {isClicking ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <MousePointerClick className="w-4 h-4" />
        )}
        {isClicking ? "Clicking…" : "Click to Increment"}
      </Button>

      <p className="mt-3 text-xs text-muted-foreground">
        Last clicked:{" "}
        <span className="font-medium">{formatLastClicked(lastClicked)}</span>
      </p>
    </motion.div>
  );
}
