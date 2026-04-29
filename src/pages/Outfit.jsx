import React, { useState, useEffect, useRef } from 'react';
import {
  Camera, Heart, Trash2, ChevronLeft,
  Shirt, Plus, Loader2, Download, RefreshCw,
  CheckCircle2, AlertCircle, Sparkles, Upload, X
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { cn } from '../utils/cn';

const WEBHOOK_URL = "https://n8n.avertisystems.com/webhook/upload-images";
const API_URL = "https://backend-project-vc5f.onrender.com";

const STEPS = [
  "Preparing images...",
  "Getting upload URLs...",
  "Uploading to cloud...",
  "AI swapping outfit...",
  "Fetching result...",
];

const DAYS_SHORT  = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const MONTHS_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const SEASONS = [
  { key: "all",    label: "All",    icon: "✦", color: "#6B7280", bg: "#F3F4F6",  activeBg: "#1F2937", activeText: "#FFFFFF" },
  { key: "winter", label: "Winter", icon: "❄", color: "#3B82F6", bg: "#EFF6FF",  activeBg: "#1D4ED8", activeText: "#FFFFFF" },
  { key: "summer", label: "Summer", icon: "☀", color: "#F59E0B", bg: "#FFFBEB",  activeBg: "#D97706", activeText: "#FFFFFF" },
  { key: "spring", label: "Spring", icon: "🌸", color: "#EC4899", bg: "#FDF2F8", activeBg: "#BE185D", activeText: "#FFFFFF" },
  { key: "autumn", label: "Autumn", icon: "🍂", color: "#EA580C", bg: "#FFF7ED", activeBg: "#C2410C", activeText: "#FFFFFF" },
];

function getSeasonForMonth(month) {
  if ([11, 0, 1].includes(month))  return "winter";
  if ([2, 3, 4].includes(month))   return "spring";
  if ([5, 6, 7].includes(month))   return "summer";
  return "autumn";
}

function resolveImageUrl(image, folder = "generated") {
  if (!image) return "";
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  if (image.startsWith("/uploads/")) return `${API_URL}${image}`;
  return `${API_URL}/uploads/${folder}/${image}`;
}

function getItemImageUrl(item) {
  if (!item) return "";
  return resolveImageUrl(item.image, "collections");
}

function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDay(y, m)    { return new Date(y, m, 1).getDay(); }
function makeKey(y, m, d)     { return `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }

export function Outfit({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('try-on');
  const [data, setData]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  const fetchCollections = () => {
    fetch(`${API_URL}/collections`)
      .then(res => res.json())
      .then(result => { setData(result); setLoading(false); })
      .catch(err  => { setError(err.message); setLoading(false); });
  };

  useEffect(() => { fetchCollections(); }, []);

  const [personFile, setPersonFile]           = useState(null);
  const [personBlob, setPersonBlob]           = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [swapping, setSwapping]               = useState(false);
  const [currentStep, setCurrentStep]         = useState(0);
  const [resultUrl, setResultUrl]             = useState(null);
  const [swapError, setSwapError]             = useState("");

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile]           = useState(null);
  const [uploadBlob, setUploadBlob]           = useState(null);
  const [uploadTitle, setUploadTitle]         = useState("");
  const [uploadSubtitle, setUploadSubtitle]   = useState("");
  const [uploading, setUploading]             = useState(false);
  const [uploadError, setUploadError]         = useState("");
  const uploadInputRef                        = useRef(null);

  const handleUploadFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadFile(file);
    setUploadBlob(URL.createObjectURL(file));
    setUploadError("");
  };

  const handleAddCustomItem = async () => {
    if (!uploadFile || !uploadTitle.trim()) {
      setUploadError("Please select an image and enter a title.");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("image",    uploadFile, uploadFile.name);
      fd.append("title",    uploadTitle.trim());
      fd.append("subtitle", uploadSubtitle.trim());
      const res = await fetch(`${API_URL}/collections`, { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed: " + res.status);
      fetchCollections();
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadBlob(null);
      setUploadTitle("");
      setUploadSubtitle("");
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const closeUploadModal = () => {
    if (uploading) return;
    setShowUploadModal(false);
    setUploadFile(null);
    setUploadBlob(null);
    setUploadTitle("");
    setUploadSubtitle("");
    setUploadError("");
  };

  const handleDeleteItem = async (e, itemId) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${API_URL}/collections/${itemId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed: " + res.status);
      if (selectedProduct?._id === itemId) setSelectedProduct(null);
      fetchCollections();
    } catch (err) {
      alert("Delete error: " + err.message);
    }
  };

  const [savedOutfits, setSavedOutfits] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError]     = useState(null);

  const fetchSavedOutfits = () => {
    setSavedLoading(true);
    setSavedError(null);
    const TAG_MAP = [
      { tag: "Work",   tagColor: "#3B82F6", tagBg: "#EFF6FF" },
      { tag: "Casual", tagColor: "#16A34A", tagBg: "#F0FDF4" },
      { tag: "Party",  tagColor: "#EF4444", tagBg: "#FEF2F2" },
      { tag: "Formal", tagColor: "#9333EA", tagBg: "#FAF5FF" },
    ];
    fetch(`${API_URL}/ai-images`)
      .then(res => {
        if (!res.ok) throw new Error("Server error: " + res.status);
        return res.json();
      })
      .then(result => {
        const list = Array.isArray(result) ? result : Array.isArray(result.data) ? result.data : [];
        const formatted = list.map((item, idx) => {
          const tagInfo  = TAG_MAP.find(t => t.tag === item.subtitle) || TAG_MAP[idx % TAG_MAP.length];
          const rawImage = item.image || item.imageUrl || item.url || item.filename || "";
          const imageUrl = resolveImageUrl(rawImage, "generated");
          return {
            id:       item._id,
            _id:      item._id,
            name:     item.title || "AI Outfit",
            date:     item.createdAt
              ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
              : "",
            image:    imageUrl,
            tag:      tagInfo.tag,
            tagColor: tagInfo.tagColor,
            tagBg:    tagInfo.tagBg,
          };
        });
        setSavedOutfits(formatted);
        setSavedLoading(false);
      })
      .catch(err => {
        setSavedError(err.message);
        setSavedLoading(false);
      });
  };

  useEffect(() => { fetchSavedOutfits(); }, []);

  const handleDeleteSaved = async (outfitId) => {
    try {
      const res = await fetch(`${API_URL}/ai-image/${outfitId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed: " + res.status);
      setSavedOutfits(prev => prev.filter(o => o._id !== outfitId));
    } catch (err) {
      alert("Delete error: " + err.message);
    }
  };

  const [planYear, setPlanYear]             = useState(new Date().getFullYear());
  const [planMonth, setPlanMonth]           = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate]     = useState(null);
  const [showPopup, setShowPopup]           = useState(false);
  const [plannedOutfits, setPlannedOutfits] = useState({});
  const [searchQuery, setSearchQuery]       = useState("");
  const [tempSelected, setTempSelected]     = useState([]);
  const [planLoading, setPlanLoading]       = useState(false);
  const [planSaving, setPlanSaving]         = useState(false);
  const [activeSeason, setActiveSeason]     = useState("all");

  const stepTimer      = useRef(null);
  const personInputRef = useRef(null);

  const handlePersonPhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPersonFile(file);
    setPersonBlob(URL.createObjectURL(file));
    setResultUrl(null);
    setSwapError("");
  };

  const fetchOutfitFile = async (item) => {
    const url  = getItemImageUrl(item);
    const res  = await fetch(url);
    const blob = await res.blob();
    return new File([blob], "outfit.jpg", { type: blob.type || "image/jpeg" });
  };

  const runSteps = () => {
    setCurrentStep(0);
    let i = 0;
    stepTimer.current = setInterval(() => {
      i++;
      if (i >= STEPS.length) { clearInterval(stepTimer.current); return; }
      setCurrentStep(i);
    }, 2000);
  };

  const handleSwap = async () => {
    if (!personFile || !selectedProduct) return;
    setSwapError("");
    setResultUrl(null);
    setSwapping(true);
    runSteps();
    try {
      const outfitFile = await fetchOutfitFile(selectedProduct);
      const fd = new FormData();
      fd.append("person", personFile, personFile.name);
      fd.append("outfit", outfitFile, outfitFile.name);
      const res = await fetch(WEBHOOK_URL, { method: "POST", body: fd });
      clearInterval(stepTimer.current);
      setCurrentStep(STEPS.length - 1);
      if (!res.ok) throw new Error("Server error " + res.status);
      const data = await res.json();
      const url  = data.downloads?.[0]?.url || data.output_url || data.url || data.image_url || data.result || "";
      if (!url) throw new Error("No result URL returned");
      setResultUrl(url);
    } catch (err) {
      clearInterval(stepTimer.current);
      setSwapError(err.message);
    } finally {
      setSwapping(false);
    }
  };

  const handleSave = async () => {
    if (!resultUrl) return;
    setActiveTab("saved");
    try {
      const imgRes = await fetch(resultUrl);
      const blob   = await imgRes.blob();
      const file   = new File([blob], "ai-result.jpg", { type: blob.type || "image/jpeg" });
      const fd     = new FormData();
      fd.append("image",    file, file.name);
      fd.append("title",    selectedProduct?.title || selectedProduct?.name || "AI Outfit");
      fd.append("subtitle", "Casual");
      const res = await fetch(`${API_URL}/ai-upload`, { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed: " + res.status);
      fetchSavedOutfits();
    } catch (err) {
      console.error("AI upload error:", err.message);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = "ai-outfit-result.jpg";
    a.target = "_blank";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const handleReset = () => {
    setResultUrl(null);
    setSwapError("");
    setPersonFile(null);
    setPersonBlob(null);
    setSelectedProduct(null);
    setCurrentStep(0);
  };

  const canSwap = personFile && selectedProduct && !swapping;

  const daysInMonth = getDaysInMonth(planYear, planMonth);
  const firstDay    = getFirstDay(planYear, planMonth);
  const today       = new Date();
  const todayKey    = makeKey(today.getFullYear(), today.getMonth(), today.getDate());
  const currentMonthSeason = getSeasonForMonth(planMonth);

  const seasonFilteredOutfits = savedOutfits.filter(o => {
    if (activeSeason === "all") return true;
    const tag = (o.tag || "").toLowerCase();
    const s   = activeSeason.toLowerCase();
    return tag === s || tag.includes(s) ||
      (activeSeason === "winter" && ["formal", "work"].includes(tag)) ||
      (activeSeason === "summer" && ["casual", "party"].includes(tag));
  });

  const prevPlanMonth = () => { if (planMonth === 0) { setPlanMonth(11); setPlanYear(y => y - 1); } else setPlanMonth(m => m - 1); };
  const nextPlanMonth = () => { if (planMonth === 11) { setPlanMonth(0); setPlanYear(y => y + 1); } else setPlanMonth(m => m + 1); };

  useEffect(() => { setActiveSeason(getSeasonForMonth(planMonth)); }, [planMonth]);

  const handleDateClick = async (day) => {
    const key = makeKey(planYear, planMonth, day);
    setSelectedDate({ day, key });
    if (plannedOutfits[key] !== undefined) return;
    setPlanLoading(true);
    try {
      const res  = await fetch(`${API_URL}/plan/${key}`);
      if (res.status === 404) {
        setPlannedOutfits(prev => ({ ...prev, [key]: null }));
      } else {
        const data = await res.json();
        const plan = data?.data || data;
        if (plan?.outfits) plan.outfits = plan.outfits.map(o => ({ ...o, image: resolveImageUrl(o.image, "generated") }));
        setPlannedOutfits(prev => ({ ...prev, [key]: plan || null }));
      }
    } catch { setPlannedOutfits(prev => ({ ...prev, [key]: null })); }
    finally  { setPlanLoading(false); }
  };

  const handleDateDoubleClick = async (day) => {
    const key = makeKey(planYear, planMonth, day);
    setSelectedDate({ day, key });
    if (plannedOutfits[key] === undefined) {
      setPlanLoading(true);
      try {
        const res  = await fetch(`${API_URL}/plan/${key}`);
        if (res.status === 404) {
          setPlannedOutfits(prev => ({ ...prev, [key]: null }));
        } else {
          const data = await res.json();
          const plan = data?.data || data;
          if (plan?.outfits) plan.outfits = plan.outfits.map(o => ({ ...o, image: resolveImageUrl(o.image, "generated") }));
          setPlannedOutfits(prev => ({ ...prev, [key]: plan || null }));
        }
      } catch { setPlannedOutfits(prev => ({ ...prev, [key]: null })); }
      finally  { setPlanLoading(false); }
    }
    openOutfitPopup(key);
  };

  const openOutfitPopup = (key) => {
    const plan = plannedOutfits[key];
    const existing = plan?.outfits || [];
    setTempSelected(existing.map(o => o._id || o.id));
    setShowPopup(true);
    setSearchQuery("");
  };

  const toggleOutfit = (outfit) => {
    const id = outfit._id || outfit.id;
    setTempSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const saveOutfitsToPlan = async () => {
    if (!selectedDate) return;
    setPlanSaving(true);
    const chosen = savedOutfits.filter(o => tempSelected.includes(o._id || o.id));
    try {
      const res = await fetch(`${API_URL}/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date:    selectedDate.key,
          outfits: chosen.map(o => ({ _id: o._id || o.id, name: o.name, image: o.image, tag: o.tag, tagColor: o.tagColor, tagBg: o.tagBg })),
        }),
      });
      const data = await res.json();
      const plan = data?.data || data;
      if (plan?.outfits) plan.outfits = plan.outfits.map(o => ({ ...o, image: resolveImageUrl(o.image, "generated") }));
      setPlannedOutfits(prev => ({ ...prev, [selectedDate.key]: chosen.length > 0 ? plan : null }));
    } catch (err) { console.error("Plan save error:", err.message); }
    finally { setPlanSaving(false); setShowPopup(false); }
  };

  const removePlannedOutfit = async (key, outfitId, e, fallbackIdx) => {
    e.stopPropagation();
    const plan           = plannedOutfits[key];
    const currentOutfits = plan?.outfits || [];
    if (currentOutfits.length === 0) return;
    let remainingOutfits;
    if (outfitId) remainingOutfits = currentOutfits.filter(o => String(o._id || o.id || o.outfitId) !== String(outfitId));
    if (!remainingOutfits || remainingOutfits.length === currentOutfits.length) {
      if (fallbackIdx !== undefined && fallbackIdx >= 0 && fallbackIdx < currentOutfits.length)
        remainingOutfits = currentOutfits.filter((_, i) => i !== fallbackIdx);
      else return;
    }
    setPlannedOutfits(prev => ({ ...prev, [key]: remainingOutfits.length > 0 ? { ...prev[key], outfits: remainingOutfits } : null }));
    try {
      if (remainingOutfits.length === 0) {
        if (plan?._id) await fetch(`${API_URL}/plan/${plan._id}`, { method: "DELETE" });
      } else {
        await fetch(`${API_URL}/plan`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: key, outfits: remainingOutfits.map(o => ({ _id: o._id || o.id, name: o.name, image: o.image, tag: o.tag, tagColor: o.tagColor, tagBg: o.tagBg })) }),
        });
      }
    } catch (err) { console.error("Remove outfit error:", err.message); setPlannedOutfits(prev => ({ ...prev, [key]: plan })); }
  };

  const deletePlan = async (key) => {
    const plan = plannedOutfits[key];
    setPlannedOutfits(prev => ({ ...prev, [key]: null }));
    if (!plan?._id) return;
    try { await fetch(`${API_URL}/plan/${plan._id}`, { method: "DELETE" }); }
    catch (err) { console.error("Delete plan error:", err.message); }
  };

  const selectedPlan    = selectedDate ? (plannedOutfits[selectedDate.key] ?? undefined) : undefined;
  const selectedOutfits = selectedPlan?.outfits || [];

  const filteredOutfits = seasonFilteredOutfits.filter(o =>
    o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (o.tag || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pb-24 safe-top min-h-screen bg-gray-50" style={{ position: 'relative', overflow: 'hidden' }}>

      {/* ── HEADER ── */}
      <div className="bg-white/80 backdrop-blur-md sticky top-0 z-20 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate && onNavigate('home')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
            <ChevronLeft size={22} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-none">Outfit Planner</h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Virtual Wardrobe</p>
          </div>
        </div>
        <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 shadow-sm border border-rose-100">
          <Shirt size={20} />
        </div>
      </div>

      {/* ── TABS ── */}
      <div className="px-6 mt-4">
        <div className="flex p-1 bg-gray-200/50 rounded-xl">
          {['try-on', 'saved', 'planner'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 py-2.5 text-xs font-bold rounded-lg transition-all capitalize",
                activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
              )}
            >
              {tab.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 py-6">

        {/* ══════════ TAB 1: TRY ON ══════════ */}
        {activeTab === 'try-on' && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {resultUrl ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-gray-100 border-2 border-white shadow-md">
                    {personBlob && <img src={personBlob} alt="Before" className="w-full h-full object-contain" />}
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[9px] font-bold px-2 py-1 rounded-full tracking-wide">BEFORE</div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-gray-100 border-2 border-rose-200 shadow-md shadow-rose-100">
                    <img src={resultUrl} alt="AI Result" className="w-full h-full object-contain" />
                    <div className="absolute top-2 right-2">
                      <div className="flex items-center gap-1 bg-rose-500 text-white text-[9px] font-bold px-2 py-1 rounded-full">
                        <Sparkles size={9} /> AI
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-rose-500/80 text-white text-[9px] font-bold px-2 py-1 rounded-full tracking-wide">AFTER</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={handleReset} className="flex flex-col items-center gap-1.5 py-3 bg-white rounded-2xl border border-gray-200 shadow-sm hover:bg-gray-50 active:scale-95 transition-all">
                    <RefreshCw size={18} className="text-gray-500" />
                    <span className="text-[10px] font-bold text-gray-600">Try Again</span>
                  </button>
                  <button onClick={handleSave} className="flex flex-col items-center gap-1.5 py-3 bg-rose-50 rounded-2xl border border-rose-200 shadow-sm hover:bg-rose-100 active:scale-95 transition-all">
                    <Heart size={18} className="text-rose-500" />
                    <span className="text-[10px] font-bold text-rose-600">Save</span>
                  </button>
                  <button onClick={handleDownload} className="flex flex-col items-center gap-1.5 py-3 bg-white rounded-2xl border border-gray-200 shadow-sm hover:bg-gray-50 active:scale-95 transition-all">
                    <Download size={18} className="text-gray-500" />
                    <span className="text-[10px] font-bold text-gray-600">Download</span>
                  </button>
                </div>
              </div>

            ) : swapping ? (
              <div className="rounded-3xl bg-white border border-gray-100 shadow-lg overflow-hidden">
                <div className="relative aspect-[3/4] bg-gray-50 flex items-center justify-center">
                  {personBlob && <img src={personBlob} alt="Person" className="absolute inset-0 w-full h-full object-contain opacity-30" />}
                  <div className="relative z-10 flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-rose-50 border-4 border-rose-100 flex items-center justify-center shadow-lg">
                      <Loader2 size={36} className="text-rose-500 animate-spin" />
                    </div>
                    <div className="text-center px-6">
                      <p className="text-sm font-bold text-gray-800">AI is working its magic...</p>
                      <p className="text-xs text-gray-400 mt-1">Please wait ~10 seconds</p>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 space-y-2">
                  {STEPS.map((step, i) => (
                    <div key={i} className={cn("flex items-center gap-3 py-1.5 transition-all duration-300", i < currentStep ? "opacity-40" : "", i > currentStep ? "opacity-20" : "")}>
                      <div className={cn("w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all",
                        i < currentStep   ? "bg-emerald-100 text-emerald-500" :
                        i === currentStep ? "bg-rose-100 text-rose-500" :
                                            "bg-gray-100 text-gray-300"
                      )}>
                        {i < currentStep ? <CheckCircle2 size={12} /> : i === currentStep ? <Loader2 size={11} className="animate-spin" /> : <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />}
                      </div>
                      <span className={cn("text-xs font-medium transition-colors", i === currentStep ? "text-gray-900" : "text-gray-400")}>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

            ) : (
              <>
                <div className="rounded-3xl overflow-hidden border border-gray-200 shadow-lg bg-white">
                  <div className="flex" style={{ height: 340 }}>
                    <label className={cn("flex-1 relative flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors", personBlob ? "bg-gray-50" : "bg-gray-50 hover:bg-gray-100")}>
                      <input type="file" accept="image/*" className="hidden" onChange={handlePersonPhoto} />
                      {personBlob ? (
                        <>
                          <img src={personBlob} alt="Person" className="absolute inset-0 w-full h-full object-contain" />
                          <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                            <span className="text-white text-[10px] font-bold bg-black/50 px-3 py-1.5 rounded-full">↻ Change</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 pointer-events-none px-4 text-center">
                          <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center text-2xl">🧍</div>
                          <p className="text-xs font-semibold text-gray-600">Your Photo</p>
                          <p className="text-[10px] text-gray-400">Tap to upload</p>
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/90 border border-gray-200 text-gray-600 text-[9px] font-bold px-2 py-1 rounded-full shadow-sm">
                        <Camera size={9} /> PERSON
                      </div>
                    </label>

                    <div className="w-px bg-gray-200 relative flex items-center justify-center z-10">
                      <div className="absolute w-7 h-7 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center shadow-md text-xs">✦</div>
                    </div>

                    <div className="flex-1 relative bg-white flex flex-col items-center justify-center gap-3">
                      {selectedProduct ? (
                        <>
                          <img src={getItemImageUrl(selectedProduct)} alt={selectedProduct.title || selectedProduct.name || "Outfit"} className="absolute inset-0 w-full h-full object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
                          <div className="absolute top-3 right-3 flex items-center gap-1 bg-rose-500 text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-sm">
                            <Shirt size={9} /> OUTFIT
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 px-4 text-center pointer-events-none">
                          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 shadow-sm flex items-center justify-center text-2xl">👗</div>
                          <p className="text-xs font-semibold text-gray-600">Select Outfit</p>
                          <p className="text-[10px] text-gray-400">Pick from below</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-3 border-t border-gray-100">
                    <button onClick={handleSwap} disabled={!canSwap}
                      className={cn("w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                        canSwap ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-200 hover:shadow-rose-300 hover:-translate-y-0.5 active:scale-[.98]" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      )}>
                      <Sparkles size={16} />
                      {!personFile && !selectedProduct ? "Upload photo & select outfit" : !personFile ? "Upload your photo first" : !selectedProduct ? "Select an outfit below" : "✦ Try On with AI"}
                    </button>
                  </div>
                </div>

                {swapError && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-2xl">
                    <AlertCircle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-red-600">{swapError}</p>
                  </div>
                )}

                <div className="text-center">
                  <h3 className="text-base font-bold text-gray-900">AI Virtual Try-On</h3>
                  <p className="text-xs text-gray-500 mt-1">Select an outfit below, then tap Try On</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {data.map((item) => (
                    <Card key={item._id}
                      className={cn("p-3 cursor-pointer transition-all hover:scale-[1.02] active:scale-[.98] group", selectedProduct?._id === item._id ? "ring-2 ring-rose-500 shadow-lg shadow-rose-100" : "hover:shadow-md")}
                      onClick={() => { setSelectedProduct(item); setResultUrl(null); setSwapError(""); }}>
                      <div className="aspect-square rounded-xl bg-gray-50 mb-2 overflow-hidden relative">
                        <img src={getItemImageUrl(item)} alt={item.title || item.name} className="w-full h-full object-cover" />
                        {selectedProduct?._id === item._id && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center shadow-md">
                            <CheckCircle2 size={12} className="text-white" />
                          </div>
                        )}
                        <button onClick={(e) => handleDeleteItem(e, item._id)} className="absolute top-1.5 left-1.5 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center text-red-400 shadow opacity-0 group-hover:opacity-100 hover:bg-red-50 transition-all">
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <h4 className="text-xs font-bold text-gray-900 truncate">{item.title || item.name}</h4>
                      <p className="text-[10px] text-gray-400">{item.subtitle}</p>
                    </Card>
                  ))}
                  <Card className="p-3 border-2 border-dashed border-gray-200 bg-gray-50/50 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white hover:border-rose-300 transition-colors min-h-[160px]" onClick={() => setShowUploadModal(true)}>
                    <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400"><Plus size={20} /></div>
                    <span className="text-xs font-medium text-gray-400 text-center">Add Custom Item</span>
                  </Card>
                </div>
              </>
            )}
          </div>
        )}

        {/* ══════════ TAB 2: SAVED ══════════ */}
        {activeTab === 'saved' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {savedLoading && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Loader2 size={32} className="animate-spin mb-3 text-rose-400" />
                <p className="text-xs font-medium">Loading saved outfits...</p>
              </div>
            )}
            {!savedLoading && savedError && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-2xl">
                <AlertCircle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-600">{savedError}</p>
              </div>
            )}
            {!savedLoading && !savedError && savedOutfits.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Heart size={40} className="mb-3 opacity-30" />
                <p className="text-sm font-medium">No saved outfits yet</p>
                <p className="text-xs mt-1">Try on an outfit and save it!</p>
              </div>
            )}
            {!savedLoading && !savedError && savedOutfits.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {savedOutfits.map((outfit) => (
                  <Card key={outfit._id || outfit.id} className="overflow-hidden group cursor-pointer">
                    <div style={{ height: 200 }} className="bg-gray-100 relative w-full">
                      <img src={outfit.image} alt={outfit.name} className="absolute inset-0 w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleDeleteSaved(outfit._id || outfit.id)} className="p-1.5 bg-white/90 rounded-full text-red-500 shadow hover:bg-red-50">
                          <Trash2 size={13} />
                        </button>
                      </div>
                      {outfit.tag && (
                        <div className="absolute top-2 left-2">
                          <span className="text-[9px] font-bold text-white px-2 py-1 rounded-full" style={{ background: outfit.tagColor }}>{outfit.tag}</span>
                        </div>
                      )}
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
                        <p className="text-white text-xs font-bold">{outfit.name}</p>
                        <p className="text-white/70 text-[10px]">{outfit.date}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════ TAB 3: PLANNER ══════════ */}
        {activeTab === 'planner' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">

            

            {/* ════ CALENDAR ════ */}
            <div className="rounded-2xl bg-gray-50 border border-gray-100 p-4">
              <div className="flex justify-between items-center mb-4">
                <button onClick={prevPlanMonth} className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 font-bold shadow-sm">‹</button>
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-sm font-bold text-gray-900">{MONTHS_FULL[planMonth]} {planYear}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: SEASONS.find(s => s.key === currentMonthSeason)?.bg, color: SEASONS.find(s => s.key === currentMonthSeason)?.activeBg }}>
                    {SEASONS.find(s => s.key === currentMonthSeason)?.icon} {SEASONS.find(s => s.key === currentMonthSeason)?.label}
                  </span>
                </div>
                <button onClick={nextPlanMonth} className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 font-bold shadow-sm">›</button>
              </div>

              <div className="grid grid-cols-7 mb-2">
                {DAYS_SHORT.map((d, i) => (
                  <div key={i} className={cn("text-center text-[10px] font-bold py-1", i === 0 || i === 6 ? "text-rose-400" : "text-gray-400")}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array(firstDay).fill(null).map((_, i) => <div key={"e" + i} />)}
                {Array(daysInMonth).fill(null).map((_, i) => {
                  const day        = i + 1;
                  const key        = makeKey(planYear, planMonth, day);
                  const isToday    = key === todayKey;
                  const plan       = plannedOutfits[key];
                  const hasOutfit  = plan?.outfits?.length > 0;
                  const isSelected = selectedDate?.key === key;
                  const isWeekend  = (firstDay + i) % 7 === 0 || (firstDay + i) % 7 === 6;
                  return (
                    <div key={day} onClick={() => handleDateClick(day)} onDoubleClick={() => handleDateDoubleClick(day)}
                      className={cn("relative text-center py-1.5 rounded-xl cursor-pointer transition-all text-xs font-semibold select-none",
                        isSelected ? "bg-rose-500 text-white shadow-md shadow-rose-200" : isToday ? "bg-rose-50 text-rose-600 font-bold border border-rose-200" : isWeekend ? "text-rose-400 hover:bg-rose-50" : "text-gray-600 hover:bg-gray-100"
                      )}>
                      {day}
                      {hasOutfit && (
                        <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                          {plan.outfits.slice(0, 3).map((o, idx) => (
                            <div key={idx} className="w-1 h-1 rounded-full" style={{ background: isSelected ? "rgba(255,255,255,0.8)" : (o.tagColor || '#F43F5E') }} />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-center text-[10px] text-gray-400 font-medium mt-3">
                Single tap = select &nbsp;•&nbsp; Double tap = plan outfit
              </p>
            </div>

            {selectedDate && (
              <div className="flex gap-2">
                <button onClick={() => openOutfitPopup(selectedDate.key)}
                  className="flex-1 py-3 rounded-2xl font-bold text-sm bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-200 hover:shadow-rose-300 hover:-translate-y-0.5 active:scale-[.98] transition-all flex items-center justify-center gap-2">
                  <Sparkles size={15} />
                  Plan Outfit — {MONTHS_FULL[planMonth].slice(0, 3)} {selectedDate.day}
                  {selectedOutfits.length > 0 && <span className="bg-white/25 rounded-full px-2 py-0.5 text-[11px]">{selectedOutfits.length}</span>}
                </button>
                {selectedOutfits.length > 0 && (
                  <button onClick={() => deletePlan(selectedDate.key)} className="w-12 py-3 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-400 hover:bg-red-100 transition-all">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            )}


            {/* ════ SEASON FILTER ════ */}
            <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2.5 px-1">Season</p>
              <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
                {SEASONS.map((s) => {
                  const isActive = activeSeason === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setActiveSeason(s.key)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95 flex-shrink-0 border"
                      style={isActive ? {
                        background:  s.activeBg,
                        color:       s.activeText,
                        borderColor: s.activeBg,
                        boxShadow:   `0 4px 12px ${s.color}40`,
                      } : {
                        background:  s.bg,
                        color:       s.color,
                        borderColor: s.color + "30",
                      }}
                    >
                      <span style={{ fontSize: 14 }}>{s.icon}</span>
                      {s.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2.5 px-1 flex items-center gap-2">
                <div className="h-1 flex-1 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: activeSeason === "all" ? "100%" : "25%",
                      marginLeft: activeSeason === "winter" ? "0%" : activeSeason === "spring" ? "25%" : activeSeason === "summer" ? "50%" : activeSeason === "autumn" ? "75%" : "0%",
                      background: SEASONS.find(s => s.key === activeSeason)?.activeBg || "#1F2937",
                    }}
                  />
                </div>
                <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                  {activeSeason === "all"
                    ? `${savedOutfits.length} outfits`
                    : `${seasonFilteredOutfits.length} for ${SEASONS.find(s => s.key === activeSeason)?.label}`
                  }
                </span>
              </div>
            </div>

            {/* ════ SESSION OUTFIT STRIP ════ */}
            <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 pt-3 pb-2 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-900">My Wardrobe</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {activeSeason === "all"
                      ? `${savedOutfits.length} saved look${savedOutfits.length !== 1 ? "s" : ""}`
                      : `${seasonFilteredOutfits.length} ${SEASONS.find(s => s.key === activeSeason)?.label} look${seasonFilteredOutfits.length !== 1 ? "s" : ""}`}
                  </p>
                </div>
                <span className="text-base">👗</span>
              </div>

              {savedLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 size={18} className="animate-spin text-rose-400" />
                </div>
              ) : seasonFilteredOutfits.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-gray-400">
                  <span className="text-2xl mb-1">🪄</span>
                  <p className="text-[11px] font-medium">No outfits yet — save some from Try On!</p>
                </div>
              ) : (
                <div
                  className="flex gap-3 overflow-x-auto px-4 pb-4 pt-1 scrollbar-none"
                  style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
                >
                  {seasonFilteredOutfits.map((outfit) => (
                    <div
                      key={outfit._id || outfit.id}
                      className="flex-shrink-0 flex flex-col items-center gap-1.5"
                      style={{ width: 68 }}
                    >
                      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 border-2 border-white shadow-md relative">
                        <img
                          src={outfit.image}
                          alt={outfit.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        {outfit.tagColor && (
                          <div
                            className="absolute bottom-0 inset-x-0 h-1 rounded-b-xl"
                            style={{ background: outfit.tagColor }}
                          />
                        )}
                      </div>
                      <p
                        className="text-[9px] font-semibold text-gray-500 text-center leading-tight"
                        style={{ maxWidth: 64, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                      >
                        {outfit.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ════ SELECTED DATE OUTFITS ════ */}
            <div>
              {selectedDate ? (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-gray-900">{MONTHS_FULL[planMonth].slice(0, 3)} {selectedDate.day} — Outfits</p>
                    {selectedOutfits.length > 0 && (
                      <span className="bg-rose-50 text-rose-500 border border-rose-100 rounded-full px-3 py-0.5 text-[11px] font-bold">
                        {selectedOutfits.length} outfit{selectedOutfits.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  {planLoading && (
                    <div className="flex items-center justify-center py-8 text-gray-400">
                      <Loader2 size={20} className="animate-spin mr-2 text-rose-400" />
                      <span className="text-xs">Loading...</span>
                    </div>
                  )}

                  {!planLoading && selectedOutfits.length === 0 && (
                    <div className="text-center py-8 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50">
                      <div className="text-3xl mb-2">🪄</div>
                      <p className="text-xs text-gray-400 font-medium">Double tap a date to add outfits</p>
                    </div>
                  )}

                  {!planLoading && selectedOutfits.length > 0 && (
                    <div className="space-y-2">
                      {selectedOutfits.map((outfit, idx) => (
                        <div key={outfit._id || outfit.id || idx} className="flex items-center gap-3 p-3 rounded-2xl border shadow-sm"
                          style={{ background: outfit.tagBg || '#F9FAFB', borderColor: (outfit.tagColor || '#E5E7EB') + '33' }}>
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shadow-sm flex-shrink-0">
                            <img src={outfit.image} alt={outfit.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display='none'; }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-900 truncate">{outfit.name}</p>
                            {outfit.tag && <span className="text-[9px] font-bold text-white px-2 py-0.5 rounded mt-1 inline-block" style={{ background: outfit.tagColor || '#9CA3AF' }}>{outfit.tag}</span>}
                          </div>
                          <button onClick={(e) => removePlannedOutfit(selectedDate.key, outfit._id || outfit.id || outfit.outfitId, e, idx)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/60 text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors flex-shrink-0">✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-3xl mb-2">📅</div>
                  <p className="text-xs font-medium">Tap a date to see planned outfits</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ══════════ OUTFIT PICKER POPUP ══════════ */}
      {showPopup && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,10,40,0.5)', zIndex: 200, display: 'flex', alignItems: 'flex-end', backdropFilter: 'blur(4px)', minHeight: '100%' }}
          onClick={() => setShowPopup(false)}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '28px 28px 0 0', width: '100%', maxHeight: '82vh', display: 'flex', flexDirection: 'column', boxShadow: '0 -12px 50px rgba(244,63,94,0.15)', animation: 'slideUpOutfit .3s cubic-bezier(.32,1.2,.5,1)' }}>
            <div className="flex justify-center pt-3 pb-1"><div className="w-9 h-1 rounded-full bg-gray-200" /></div>
            <div className="px-5 pb-3 pt-1 border-b border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-base text-gray-900">Choose Outfits ✨</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {MONTHS_FULL[planMonth]} {selectedDate?.day}, {planYear} &nbsp;•&nbsp;
                    <span className="text-rose-500 font-bold">{tempSelected.length} selected</span>
                  </p>
                </div>
                <button onClick={() => setShowPopup(false)} className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 font-bold hover:bg-gray-200 transition-colors">✕</button>
              </div>

              <div className="flex gap-1.5 mt-3 overflow-x-auto pb-0.5 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
                {SEASONS.map((s) => {
                  const isActive = activeSeason === s.key;
                  return (
                    <button key={s.key} onClick={() => setActiveSeason(s.key)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all flex-shrink-0 border"
                      style={isActive ? { background: s.activeBg, color: s.activeText, borderColor: s.activeBg } : { background: s.bg, color: s.color, borderColor: s.color + "30" }}>
                      <span style={{ fontSize: 11 }}>{s.icon}</span>
                      {s.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative mt-2.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-sm">🔍</span>
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search by name or tag..."
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs font-medium text-gray-800 bg-gray-50 outline-none focus:border-rose-300 focus:bg-white transition-colors" />
              </div>
            </div>

            <div className="overflow-y-auto flex-1 px-4 py-3 space-y-2">
              {filteredOutfits.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-3xl mb-2">👗</div>
                  <p className="text-xs font-medium">{activeSeason !== "all" ? `No ${SEASONS.find(s => s.key === activeSeason)?.label} outfits` : "No saved outfits yet"}</p>
                  <p className="text-[10px] mt-1 text-gray-300">{activeSeason !== "all" ? "Try switching to All season" : "Try on outfits and save them first!"}</p>
                </div>
              ) : filteredOutfits.map(outfit => {
                const id       = outfit._id || outfit.id;
                const isChosen = tempSelected.includes(id);
                return (
                  <div key={id} className="flex items-center gap-3 p-3 rounded-2xl border-2 transition-all"
                    style={{ background: isChosen ? '#FFF1F2' : (outfit.tagBg || '#F9FAFB'), borderColor: isChosen ? '#F43F5E' : (outfit.tagColor || '#E5E7EB') + '44', boxShadow: isChosen ? '0 4px 14px rgba(244,63,94,0.12)' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm">
                      <img src={outfit.image} alt={outfit.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display='none'; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{outfit.name}</p>
                      <p className="text-[10px] text-gray-400 font-medium mb-1">{outfit.date}</p>
                      {outfit.tag && <span className="text-[9px] font-bold text-white px-2 py-0.5 rounded" style={{ background: outfit.tagColor || '#9CA3AF' }}>{outfit.tag}</span>}
                    </div>
                    <div onClick={() => toggleOutfit(outfit)}
                      className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer font-bold text-sm transition-all border-2"
                      style={{ background: isChosen ? '#F43F5E' : '#fff', borderColor: isChosen ? '#F43F5E' : '#D1D5DB', color: '#fff', boxShadow: isChosen ? '0 2px 8px rgba(244,63,94,0.35)' : 'none' }}>
                      {isChosen ? "✓" : ""}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-4 pb-6 pt-3 border-t border-gray-100">
              <button onClick={saveOutfitsToPlan}
                className={cn("w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                  tempSelected.length > 0 && !planSaving ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-200 hover:shadow-rose-300 hover:-translate-y-0.5" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                )}>
                {planSaving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : tempSelected.length > 0 ? `✨ Save ${tempSelected.length} Outfit${tempSelected.length > 1 ? "s" : ""}` : "Select outfits above"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════ ADD CUSTOM ITEM MODAL ══════════ */}
      {showUploadModal && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,10,40,0.55)', zIndex: 300, display: 'flex', alignItems: 'flex-end', backdropFilter: 'blur(4px)', minHeight: '100%' }}
          onClick={closeUploadModal}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: '28px 28px 0 0', width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 -12px 50px rgba(244,63,94,0.15)', animation: 'slideUpOutfit .3s cubic-bezier(.32,1.2,.5,1)' }}>
            <div className="flex justify-center pt-3 pb-1"><div className="w-9 h-1 rounded-full bg-gray-200" /></div>
            <div className="px-5 pb-3 pt-1 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="font-bold text-base text-gray-900">Add Custom Item ✨</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Upload to your wardrobe collection</p>
              </div>
              <button onClick={closeUploadModal} className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 font-bold hover:bg-gray-200 transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
              <label className="block cursor-pointer">
                <input ref={uploadInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadFileChange} />
                <div className={cn("relative rounded-2xl overflow-hidden border-2 border-dashed transition-all flex items-center justify-center",
                  uploadBlob ? "border-rose-300 bg-rose-50/30" : "border-gray-200 bg-gray-50 hover:border-rose-300 hover:bg-rose-50/20")} style={{ height: 220 }}>
                  {uploadBlob ? (
                    <>
                      <img src={uploadBlob} alt="Preview" className="absolute inset-0 w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/25 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                        <span className="text-white text-[11px] font-bold bg-black/50 px-3 py-1.5 rounded-full">↻ Change Photo</span>
                      </div>
                      <div className="absolute top-2 right-2 bg-rose-500 text-white text-[9px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 size={9} /> Selected
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-3 pointer-events-none text-center px-6">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                        <Upload size={24} className="text-rose-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-700">Tap to upload image</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">JPG, PNG, WEBP supported</p>
                      </div>
                    </div>
                  )}
                </div>
              </label>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Item Title <span className="text-rose-400">*</span></label>
                <input type="text" value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} placeholder="e.g. Summer Kurta, Party Dress..." maxLength={60}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 bg-gray-50 outline-none focus:border-rose-400 focus:bg-white transition-colors" />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Subtitle / Tag <span className="text-gray-300">(optional)</span></label>
                <input type="text" value={uploadSubtitle} onChange={e => setUploadSubtitle(e.target.value)} placeholder="e.g. Casual, Formal, Work..." maxLength={40}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 bg-gray-50 outline-none focus:border-rose-400 focus:bg-white transition-colors" />
              </div>

              {uploadError && (
                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-2xl">
                  <AlertCircle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-600">{uploadError}</p>
                </div>
              )}
            </div>

            <div className="px-5 pb-6 pt-3 border-t border-gray-100">
              <button onClick={handleAddCustomItem} disabled={uploading || !uploadFile || !uploadTitle.trim()}
                className={cn("w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                  !uploading && uploadFile && uploadTitle.trim() ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-200 hover:shadow-rose-300 hover:-translate-y-0.5 active:scale-[.98]" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                )}>
                {uploading ? <><Loader2 size={15} className="animate-spin" /> Uploading...</> : <><Upload size={15} /> Add to Wardrobe</>}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUpOutfit {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        .scrollbar-none::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}
