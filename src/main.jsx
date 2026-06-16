import React from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarClock,
  Code2,
  Database,
  Gauge,
  GitBranch,
  ListChecks,
  Menu,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import "./styles.css";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CATEGORIES,
  DATASET_SIZES,
  TOP_N_OPTIONS,
  addPositionDelta,
  calculateScore,
  generateDataset,
  getSampleItems,
  quickSortRank,
  sanitizeItem,
} from "./recommendationEngine.js";

const navItems = [
  { label: "Home", path: "/", icon: BookOpen },
  { label: "Generate Event", path: "/events/generate", icon: CalendarClock },
  { label: "Score Event", path: "/events/score", icon: Calculator },
  { label: "Rank Event", path: "/events/rank", icon: ListChecks },
  { label: "Dataset", path: "/dataset", icon: Database },
  { label: "Ranking", path: "/ranking", icon: Trophy },
  { label: "Visualizer", path: "/visualizer", icon: GitBranch },
  { label: "Performance", path: "/performance", icon: Gauge },
  { label: "C++ Code", path: "/code", icon: Code2 },
];

const formatScore = (value) => Number(value || 0).toFixed(2);

const eventPages = [
  {
    label: "Generate Dataset",
    path: "/events/generate",
    icon: CalendarClock,
    action: "Generate",
    title: "Event 1: Candidate Dataset Generation",
    description:
      "Create or load recommendation candidates before the ranking engine starts.",
    detail:
      "This page represents the first real-time event: new products, videos, courses, articles, and ads enter the candidate pool.",
  },
  {
    label: "Calculate Scores",
    path: "/events/score",
    icon: Calculator,
    action: "Score",
    title: "Event 2: Behavior Score Calculation",
    description:
      "Clicks, ratings, view time, saves, and category match become relevance scores.",
    detail:
      "The dashboard applies the weighted formula and keeps the score transparent for DSA evaluation.",
  },
  {
    label: "Rank Results",
    path: "/events/rank",
    icon: ListChecks,
    action: "Rank",
    title: "Event 3: Randomized Quick Sort Ranking",
    description:
      "The scored candidates are sorted from highest relevance to lowest relevance.",
    detail:
      "Random pivots reduce patterned worst-case behavior while comparisons, swaps, and pivots are recorded.",
  },
];

function RootApp() {
  return (
    <BrowserRouter>
      <RecommendationSite />
    </BrowserRouter>
  );
}

function RecommendationSite() {
  const location = useLocation();
  const [items, setItems] = React.useState(() => getSampleItems());
  const [rankedItems, setRankedItems] = React.useState([]);
  const [datasetSize, setDatasetSize] = React.useState(10);
  const [category, setCategory] = React.useState("All");
  const [topN, setTopN] = React.useState(10);
  const [metrics, setMetrics] = React.useState(null);
  const [steps, setSteps] = React.useState([]);
  const [form, setForm] = React.useState({
    title: "",
    category: "Product",
    clicks: 90,
    rating: 4.2,
    viewTime: 70,
    saveCount: 15,
    categoryMatch: 1,
  });

  const scoredItems = React.useMemo(
    () => items.map((item) => ({ ...item, score: calculateScore(item) })),
    [items],
  );

  const filteredItems = React.useMemo(() => {
    if (category === "All") return scoredItems;
    return scoredItems.filter((item) => item.category === category);
  }, [category, scoredItems]);

  const visibleRankedItems = rankedItems.slice(
    0,
    topN === "All" ? rankedItems.length : Number(topN),
  );

  function calculateScores() {
    setItems((current) =>
      current.map((item) => ({ ...item, score: calculateScore(item) })),
    );
  }

  function rankItems() {
    const before = rankedItems.length ? rankedItems : filteredItems;
    const ranked = quickSortRank(filteredItems, {
      maxSteps: filteredItems.length > 100 ? 28 : 80,
    });
    setRankedItems(addPositionDelta(ranked.items, before));
    setMetrics(ranked.metrics);
    setSteps(ranked.steps);
  }

  function generateNewDataset(size = datasetSize) {
    const nextSize = Number(size);
    setDatasetSize(nextSize);
    setItems(generateDataset(nextSize));
    setRankedItems([]);
    setMetrics(null);
    setSteps([]);
  }

  function resetDataset() {
    setItems(getSampleItems());
    setRankedItems([]);
    setMetrics(null);
    setSteps([]);
    setCategory("All");
    setTopN(10);
    setDatasetSize(10);
  }

  function addManualItem(event) {
    event.preventDefault();
    const nextId = Math.max(100, ...items.map((item) => item.itemId)) + 1;
    const item = sanitizeItem({
      ...form,
      itemId: nextId,
      title: form.title.trim() || `Manual Recommendation ${nextId}`,
    });
    setItems((current) => [...current, { ...item, score: calculateScore(item) }]);
    setForm((current) => ({ ...current, title: "" }));
    setRankedItems([]);
    setMetrics(null);
    setSteps([]);
  }

  React.useEffect(() => {
    if (!filteredItems.length) {
      setRankedItems([]);
      setMetrics(null);
      setSteps([]);
      return;
    }
    const ranked = quickSortRank(filteredItems, {
      maxSteps: filteredItems.length > 100 ? 24 : 70,
    });
    setRankedItems(ranked.items);
    setMetrics(ranked.metrics);
    setSteps(ranked.steps);
  }, [category, items.length]);

  const context = {
    form,
    setForm,
    items: scoredItems,
    filteredItems,
    rankedItems,
    visibleRankedItems,
    datasetSize,
    setDatasetSize,
    category,
    setCategory,
    topN,
    setTopN,
    metrics,
    steps,
    calculateScores,
    rankItems,
    generateNewDataset,
    resetDataset,
    addManualItem,
  };

  const page = navItems.find((item) => item.path === location.pathname) ?? navItems[0];
  const isHome = location.pathname === "/";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[268px_minmax(0,1fr)]">
        <DesktopSidebar />
        <main className="min-w-0">
          <Header page={page} context={context} isHome={isHome} />
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
            {!isHome && <MetricsStrip context={context} />}
            <Routes>
              <Route path="/" element={<HomePage context={context} />} />
              <Route
                path="/events/generate"
                element={<EventPage context={context} event={eventPages[0]} />}
              />
              <Route
                path="/events/score"
                element={<EventPage context={context} event={eventPages[1]} />}
              />
              <Route
                path="/events/rank"
                element={<EventPage context={context} event={eventPages[2]} />}
              />
              <Route path="/dataset" element={<DatasetPage context={context} />} />
              <Route path="/ranking" element={<RankingPage context={context} />} />
              <Route path="/visualizer" element={<VisualizerPage context={context} />} />
              <Route path="/performance" element={<PerformancePage context={context} />} />
              <Route path="/code" element={<CodePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function DesktopSidebar() {
  return (
    <aside className="hidden border-r bg-sidebar text-sidebar-foreground lg:flex lg:flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex size-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Shuffle />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-semibold leading-none">RecRank</p>
          <p className="text-xs text-sidebar-foreground/70">DSA Case Study 157</p>
        </div>
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {navItems.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}
      </nav>
      <div className="mt-auto p-4">
        <Card className="bg-sidebar-accent text-sidebar-accent-foreground ring-sidebar-border">
          <CardHeader>
            <CardDescription>Algorithm</CardDescription>
            <CardTitle>Randomized Quick Sort</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-sidebar-foreground/75">
            Descending by weighted recommendation score with randomized pivots.
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}

function NavItem({ item }) {
  const Icon = item.icon;
  return (
    <NavLink
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
        ].join(" ")
      }
      to={item.path}
    >
      <Icon />
      {item.label}
    </NavLink>
  );
}

function Header({ page, context, isHome }) {
  return (
    <header className="border-b bg-background/95 supports-backdrop-filter:bg-background/80 supports-backdrop-filter:backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <MobileNav />
            <div>
              <Badge variant="secondary">Real-time simulation</Badge>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                {page.label === "Home"
                  ? "Recommendation Engine Ranking System"
                  : page.label}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Weighted behavior signals ranked with Randomized Quick Sort.
              </p>
            </div>
          </div>
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/ranking">
              <Trophy data-icon="inline-start" />
              Open Ranking
            </Link>
          </Button>
        </div>
        {!isHome && <ControlBar context={context} />}
      </div>
    </header>
  );
}

function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="lg:hidden" size="icon" variant="outline">
          <Menu />
          <span className="sr-only">Open navigation</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>RecRank</SheetTitle>
          <SheetDescription>DSA case study navigation</SheetDescription>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  ].join(" ")
                }
                key={item.path}
                to={item.path}
              >
                <Icon />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

function ControlBar({ context }) {
  return (
    <Card>
      <CardContent className="grid gap-3 pt-0 md:grid-cols-[repeat(3,minmax(120px,1fr))_auto_auto_auto] md:items-end">
        <SelectField
          label="Dataset size"
          value={String(context.datasetSize)}
          onValueChange={(value) => context.generateNewDataset(Number(value))}
          options={DATASET_SIZES.map(String)}
        />
        <SelectField
          label="Category"
          value={context.category}
          onValueChange={context.setCategory}
          options={["All", ...CATEGORIES]}
        />
        <SelectField
          label="Top-N"
          value={String(context.topN)}
          onValueChange={(value) =>
            context.setTopN(value === "All" ? "All" : Number(value))
          }
          options={TOP_N_OPTIONS.map(String)}
        />
        <Button onClick={() => context.generateNewDataset()} variant="outline">
          <Sparkles data-icon="inline-start" />
          Generate
        </Button>
        <Button onClick={context.calculateScores} variant="outline">
          <Zap data-icon="inline-start" />
          Score
        </Button>
        <Button onClick={context.rankItems}>
          <Shuffle data-icon="inline-start" />
          Rank
        </Button>
      </CardContent>
    </Card>
  );
}

function SelectField({ label, value, onValueChange, options }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

function MetricsStrip({ context }) {
  const cards = [
    {
      label: "Dataset",
      value: `${context.filteredItems.length.toLocaleString()} items`,
      detail: context.category === "All" ? "All categories" : context.category,
      icon: Database,
    },
    {
      label: "Execution",
      value: context.metrics ? `${context.metrics.executionTime.toFixed(3)} ms` : "0.000 ms",
      detail: "Browser profiler",
      icon: Activity,
    },
    {
      label: "Operations",
      value: context.metrics ? `${context.metrics.comparisons.toLocaleString()} cmp` : "0 cmp",
      detail: context.metrics ? `${context.metrics.swaps.toLocaleString()} swaps` : "0 swaps",
      icon: GitBranch,
    },
    {
      label: "Average",
      value: "O(n log n)",
      detail: "Quick Sort complexity",
      icon: BarChart3,
    },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label}>
            <CardHeader className="gap-3">
              <CardAction className="rounded-lg bg-primary/10 p-2 text-primary">
                <Icon />
              </CardAction>
              <CardDescription>{card.label}</CardDescription>
              <CardTitle className="text-2xl">{card.value}</CardTitle>
              <CardDescription>{card.detail}</CardDescription>
            </CardHeader>
          </Card>
        );
      })}
    </section>
  );
}

function HomePage({ context }) {
  return (
    <div className="flex flex-col gap-8">
      <section className="animate-rise grid gap-6 rounded-xl border bg-card p-6 shadow-sm lg:grid-cols-[minmax(0,1.1fr)_420px] lg:p-8">
        <div className="flex flex-col justify-center gap-5">
          <Badge className="w-fit" variant="secondary">
            Real-Time Recommendation Engine
          </Badge>
          <div className="flex flex-col gap-3">
            <h2 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Rank products, videos, courses, articles, and ads with Randomized Quick Sort.
            </h2>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              This homepage starts the project like a real website. Follow the
              event pages to generate candidates, calculate scores, sort the
              ranking, visualize the algorithm, and review performance.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/events/generate">
                Start Events
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/ranking">
                View Ranking
                <Trophy data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>
        <Card className="animate-float">
          <CardHeader>
            <CardDescription>Live Top 3 Preview</CardDescription>
            <CardTitle>Current recommendation output</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {context.rankedItems.slice(0, 3).map((item, index) => (
              <div
                className="group flex items-center justify-between gap-3 rounded-lg border bg-card p-3 transition-transform hover:-translate-y-0.5"
                key={item.itemId}
              >
                <div className="min-w-0">
                  <Badge variant={index === 0 ? "default" : "secondary"}>Rank {index + 1}</Badge>
                  <p className="mt-2 truncate font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.category}</p>
                </div>
                <p className="text-2xl font-semibold text-primary">{formatScore(item.score)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {eventPages.map((event, index) => {
          const Icon = event.icon;
          return (
            <Card className="animate-rise transition-transform hover:-translate-y-1" key={event.path} style={{ animationDelay: `${index * 90}ms` }}>
              <CardHeader>
                <CardAction className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Icon />
                </CardAction>
                <CardDescription>Workflow Event {index + 1}</CardDescription>
                <CardTitle>{event.label}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">{event.description}</p>
                <Button asChild variant="outline">
                  <Link to={event.path}>
                    Open Page
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          ["Items", `${context.filteredItems.length}`],
          ["Algorithm", "Quick Sort"],
          ["Comparisons", context.metrics?.comparisons.toLocaleString() || "0"],
          ["Swaps", context.metrics?.swaps.toLocaleString() || "0"],
        ].map(([label, value]) => (
          <Card className="animate-rise" key={label}>
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>
    </div>
  );
}

function EventPage({ context, event }) {
  const Icon = event.icon;
  const actionHandlers = {
    Generate: () => context.generateNewDataset(context.datasetSize),
    Score: context.calculateScores,
    Rank: context.rankItems,
  };
  const nextLinks = {
    Generate: "/events/score",
    Score: "/events/rank",
    Rank: "/ranking",
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
      <Card className="animate-rise">
        <CardHeader>
          <CardAction className="rounded-lg bg-primary/10 p-2 text-primary">
            <Icon />
          </CardAction>
          <CardDescription>{event.action} workflow page</CardDescription>
          <CardTitle className="text-3xl">{event.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <p className="text-muted-foreground">{event.detail}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <MiniMetric label="Candidates" value={context.filteredItems.length.toLocaleString()} />
            <MiniMetric label="Top-N" value={String(context.topN)} />
            <MiniMetric label="Category" value={context.category} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={actionHandlers[event.action]}>
              {event.action === "Generate" && <Sparkles data-icon="inline-start" />}
              {event.action === "Score" && <Zap data-icon="inline-start" />}
              {event.action === "Rank" && <Shuffle data-icon="inline-start" />}
              Run {event.action}
            </Button>
            <Button asChild variant="outline">
              <Link to={nextLinks[event.action]}>
                Next Page
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="animate-rise">
        <CardHeader>
          <CardTitle>Event Output</CardTitle>
          <CardDescription>Live state after this workflow step.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {context.rankedItems.slice(0, 5).map((item, index) => (
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3" key={item.itemId}>
              <div className="min-w-0">
                <Badge variant={index < 3 ? "default" : "secondary"}>{index + 1}</Badge>
                <p className="mt-2 truncate font-medium">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.category}</p>
              </div>
              <p className="font-semibold text-primary">{formatScore(item.score)}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div className="rounded-lg border bg-muted/40 p-3">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 truncate text-lg font-semibold">{value}</p>
    </div>
  );
}

function DatasetPage({ context }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Add Recommendation Item</CardTitle>
          <CardDescription>Manual entry updates scores and can be ranked immediately.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={context.addManualItem}>
            <Field label="Title">
              <Input
                placeholder="Graph Algorithms Viva Prep"
                value={context.form.title}
                onChange={(event) => updateForm(context, "title", event.target.value)}
              />
            </Field>
            <SelectField
              label="Category"
              value={context.form.category}
              onValueChange={(value) => updateForm(context, "category", value)}
              options={CATEGORIES}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["clicks", "Clicks", 0, 10000, 1],
                ["rating", "Rating", 0, 5, 0.1],
                ["viewTime", "View Time", 0, 10000, 1],
                ["saveCount", "Saves", 0, 10000, 1],
                ["categoryMatch", "Match", 0, 1, 1],
              ].map(([key, label, min, max, step]) => (
                <Field key={key} label={label}>
                  <Input
                    max={max}
                    min={min}
                    step={step}
                    type="number"
                    value={context.form[key]}
                    onChange={(event) => updateForm(context, key, event.target.value)}
                  />
                </Field>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                <Plus data-icon="inline-start" />
                Add Item
              </Button>
              <Button onClick={context.resetDataset} type="button" variant="outline">
                <RotateCcw data-icon="inline-start" />
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Dataset Preview</CardTitle>
          <CardDescription>
            Showing the first 20 of {context.items.length.toLocaleString()} generated or manual items.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecommendationTable compact items={context.items.slice(0, 20)} />
        </CardContent>
      </Card>
    </div>
  );
}

function updateForm(context, key, value) {
  context.setForm((current) => ({ ...current, [key]: value }));
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function RankingPage({ context }) {
  return (
    <Tabs className="flex flex-col gap-6" defaultValue="top">
      <TabsList>
        <TabsTrigger value="top">Top Recommendations</TabsTrigger>
        <TabsTrigger value="table">Ranked Table</TabsTrigger>
        <TabsTrigger value="formula">Score Formula</TabsTrigger>
      </TabsList>
      <TabsContent value="top">
        <TopRecommendations items={context.rankedItems.slice(0, 3)} />
      </TabsContent>
      <TabsContent value="table">
        <Card>
          <CardHeader>
            <CardTitle>Ranked Output</CardTitle>
            <CardDescription>Top-N recommendations after randomized quicksort.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecommendationTable items={context.visibleRankedItems} showDelta />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="formula">
        <FormulaCard />
      </TabsContent>
    </Tabs>
  );
}

function TopRecommendations({ items }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((item, index) => (
        <Card key={item.itemId}>
          <CardHeader>
            <Badge variant={index === 0 ? "default" : "secondary"}>Rank {index + 1}</Badge>
            <CardTitle>{item.title}</CardTitle>
            <CardDescription>{item.category}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-semibold text-primary">{formatScore(item.score)}</p>
            <Separator className="my-4" />
            <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
              <span>Clicks: {item.clicks}</span>
              <span>Rating: {Number(item.rating).toFixed(1)}</span>
              <span>View: {item.viewTime}s</span>
              <span>Saves: {item.saveCount}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FormulaCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weighted Recommendation Score</CardTitle>
        <CardDescription>The score is transparent for academic evaluation.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm">
{`score = clicks*0.25
      + rating*20*0.30
      + viewTime*0.20
      + saveCount*0.15
      + categoryMatch*10*0.10`}
        </pre>
        <p className="text-sm text-muted-foreground">
          Higher scores are placed before lower scores. Duplicate scores are
          ordered by rating and clicks to keep the output stable for viva demos.
        </p>
      </CardContent>
    </Card>
  );
}

function RecommendationTable({ items, compact = false, showDelta = false }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            {!compact && <TableHead>Rank</TableHead>}
            <TableHead>Item</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Clicks</TableHead>
            <TableHead>Rating</TableHead>
            {!compact && <TableHead>View</TableHead>}
            {!compact && <TableHead>Saves</TableHead>}
            <TableHead>Score</TableHead>
            {showDelta && <TableHead>Delta</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={item.itemId}>
              {!compact && (
                <TableCell>
                  <Badge variant={index < 3 ? "default" : "secondary"}>{index + 1}</Badge>
                </TableCell>
              )}
              <TableCell className="max-w-[260px] truncate font-medium">{item.title}</TableCell>
              <TableCell>{item.category}</TableCell>
              <TableCell>{item.clicks}</TableCell>
              <TableCell>{Number(item.rating).toFixed(1)}</TableCell>
              {!compact && <TableCell>{item.viewTime}s</TableCell>}
              {!compact && <TableCell>{item.saveCount}</TableCell>}
              <TableCell className="font-semibold">{formatScore(item.score)}</TableCell>
              {showDelta && (
                <TableCell>{item.delta ? `${item.delta > 0 ? "+" : ""}${item.delta}` : "0"}</TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function VisualizerPage({ context }) {
  const visualItems = context.rankedItems.slice(0, 18);
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card>
        <CardHeader>
          <CardTitle>Randomized Quick Sort Visualizer</CardTitle>
          <CardDescription>
            Pivot and partition steps are summarized for large datasets.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {context.steps.map((step) => (
            <div className="rounded-lg border bg-card p-3" key={step.id}>
              <Badge variant={step.type === "pivot" ? "default" : "secondary"}>
                {step.type}
              </Badge>
              <p className="mt-2 font-medium">{step.title}</p>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Sorted Score Bars</CardTitle>
          <CardDescription>First 18 ranked items by score height.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-80 items-end gap-2 border-b">
            {visualItems.map((item, index) => (
              <div
                className="flex min-w-4 flex-1 items-start justify-center rounded-t-md bg-muted pt-1 text-[10px] font-medium text-muted-foreground data-[top=true]:bg-primary data-[top=true]:text-primary-foreground"
                data-top={index < 3}
                key={item.itemId}
                style={{ height: `${Math.max(12, Math.min(100, item.score))}%` }}
                title={`${item.title}: ${formatScore(item.score)}`}
              >
                {index + 1}
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
            <span>Comparisons: {context.metrics?.comparisons.toLocaleString() || 0}</span>
            <span>Swaps: {context.metrics?.swaps.toLocaleString() || 0}</span>
            <span>Pivots: {context.metrics?.pivots.toLocaleString() || 0}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PerformancePage({ context }) {
  const rows = [
    ["Dataset Size", context.filteredItems.length.toLocaleString()],
    ["Algorithm", "Randomized Quick Sort"],
    ["Execution Time", context.metrics ? `${context.metrics.executionTime.toFixed(3)} ms` : "0.000 ms"],
    ["Comparisons", context.metrics ? context.metrics.comparisons.toLocaleString() : "0"],
    ["Swaps", context.metrics ? context.metrics.swaps.toLocaleString() : "0"],
    ["Average Complexity", "O(n log n)"],
    ["Worst Complexity", "O(n²)"],
    ["Space Complexity", "O(log n) average recursion stack"],
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Profiler</CardTitle>
        <CardDescription>Measured with the browser simulation quicksort run.</CardDescription>
        <CardAction>
          <Button onClick={() => context.generateNewDataset(context.datasetSize)} variant="outline">
            <Sparkles data-icon="inline-start" />
            New Run
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div className="rounded-lg border bg-card p-4" key={label}>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-lg font-semibold">{value}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function CodePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>C++ Algorithm File</CardTitle>
        <CardDescription>
          Compile with <code>npm run cpp</code> or open <code>cpp/recommendation.cpp</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm">
{`struct RecommendationItem {
    int itemId;
    string title;
    string category;
    int clicks;
    double rating;
    int viewTime;
    int saveCount;
    int categoryMatch;
    double score;
};

// Random pivot, partition by higher score, recurse left and right.
randomizedQuickSort(items, 0, items.size() - 1, metrics, rng);`}
        </pre>
        <div className="rounded-lg border bg-card p-3 text-sm text-muted-foreground">
          Source file: <code>cpp/recommendation.cpp</code>
        </div>
      </CardContent>
    </Card>
  );
}

const rootElement = document.getElementById("root");
const root = window.__RECRANK_ROOT__ ?? createRoot(rootElement);
window.__RECRANK_ROOT__ = root;
root.render(<RootApp />);
