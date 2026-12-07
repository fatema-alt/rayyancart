"use client";

import { useState, useMemo } from "react";
import {
  Film,
  Upload,
  ExternalLink,
  Search,
  Play,
  Sparkles,
  Copy,
  Eye,
  Trash2,
  X,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

export default function AdminMediaTab({
  initialMediaAssets,
  isDarkMode,
  onCountChange,
}: {
  initialMediaAssets: any[];
  isDarkMode: boolean;
  onCountChange?: (count: number) => void;
}) {
  const [mediaAssets, setMediaAssets] = useState<any[]>(() => {
    if (initialMediaAssets && initialMediaAssets.length > 0) return initialMediaAssets;
    return [
      {
        id: "sample-img-1",
        title: "Baby Feeding Essential Showcase",
        url: "/test_feeding.webp",
        type: "IMAGE",
        category: "PRODUCT",
        fileSize: 82000,
        createdAt: new Date().toISOString(),
      },
      {
        id: "sample-svg-1",
        title: "RayyanCart Brand Emblem (Vector)",
        url: "/rayyancart-logo.svg",
        type: "SVG",
        category: "ICONS",
        fileSize: 4000,
        createdAt: new Date().toISOString(),
      },
    ];
  });

  const [showMediaModal, setShowMediaModal] = useState(false);
  const [mediaMode, setMediaMode] = useState<"upload" | "url">("upload");
  const [mediaUploadFile, setMediaUploadFile] = useState<File | null>(null);
  const [mediaTitleInput, setMediaTitleInput] = useState("");
  const [mediaUrlInput, setMediaUrlInput] = useState("");
  const [mediaTypeInput, setMediaTypeInput] = useState<"IMAGE" | "VIDEO" | "SVG" | "GIF" | "LOTTIE">("IMAGE");
  const [mediaCatInput, setMediaCatInput] = useState("PRODUCT");
  const [mediaFilterTab, setMediaFilterTab] = useState<"ALL" | "IMAGE" | "VIDEO" | "SVG" | "GIF" | "LOTTIE">("ALL");
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaToast, setMediaToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [previewMediaItem, setPreviewMediaItem] = useState<any | null>(null);
  const [assetToDelete, setAssetToDelete] = useState<any | null>(null);
  const [deletingAsset, setDeletingAsset] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const showToast = (type: "ok" | "err", text: string) => {
    setMediaToast({ type, text });
    setTimeout(() => setMediaToast(null), 3000);
  };

  const filteredMediaList = useMemo(() => {
    return mediaAssets.filter((asset) => {
      const matchType = mediaFilterTab === "ALL" || asset.type === mediaFilterTab;
      const matchSearch =
        !mediaSearch ||
        (asset.title && asset.title.toLowerCase().includes(mediaSearch.toLowerCase())) ||
        (asset.category && asset.category.toLowerCase().includes(mediaSearch.toLowerCase()));
      return matchType && matchSearch;
    });
  }, [mediaAssets, mediaFilterTab, mediaSearch]);

  const updateAssets = (next: any[]) => {
    setMediaAssets(next);
    onCountChange?.(next.length);
  };

  const handleCopyMediaUrl = (url: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      const fullUrl = url.startsWith("http") ? url : `${window.location.origin}${url}`;
      navigator.clipboard.writeText(fullUrl);
      showToast("ok", "Media URL copied to clipboard!");
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploadingMedia(true);
    try {
      if (mediaMode === "upload") {
        if (!mediaUploadFile) {
          showToast("err", "Please select a file to upload.");
          setIsUploadingMedia(false);
          return;
        }
        const formData = new FormData();
        formData.append("file", mediaUploadFile);
        formData.append("title", mediaTitleInput.trim() || mediaUploadFile.name);
        formData.append("category", mediaCatInput);

        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (data.success && data.asset) {
          updateAssets([data.asset, ...mediaAssets]);
          setShowMediaModal(false);
          setMediaUploadFile(null);
          setMediaTitleInput("");
          showToast("ok", "Media asset uploaded!");
        } else {
          showToast("err", data.message || "Upload failed");
        }
      } else {
        if (!mediaUrlInput.trim()) {
          showToast("err", "Please enter a media URL.");
          setIsUploadingMedia(false);
          return;
        }
        const res = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: mediaTitleInput.trim() || "Asset",
            url: mediaUrlInput.trim(),
            type: mediaTypeInput,
            category: mediaCatInput,
          }),
        });
        const data = await res.json();
        if (data.success && data.asset) {
          updateAssets([data.asset, ...mediaAssets]);
          setShowMediaModal(false);
          setMediaUrlInput("");
          setMediaTitleInput("");
          showToast("ok", "Media URL asset saved!");
        } else {
          showToast("err", data.message || "Failed to save URL asset");
        }
      }
    } catch (err: any) {
      showToast("err", "Error saving media asset: " + err.message);
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleDeleteMedia = (assetId: string) => {
    const found = mediaAssets.find((a) => a.id === assetId);
    if (found) setAssetToDelete(found);
  };

  const confirmDeleteMedia = async () => {
    if (!assetToDelete || deletingAsset) return;
    setDeletingAsset(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: assetToDelete.id }),
      });
      if (res.ok) {
        updateAssets(mediaAssets.filter((a) => a.id !== assetToDelete.id));
        setAssetToDelete(null);
        showToast("ok", "Media asset deleted.");
      } else {
        const data = await res.json().catch(() => ({}));
        showToast("err", data.message || "Failed to delete media asset.");
      }
    } catch {
      showToast("err", "Failed to delete media asset.");
    } finally {
      setDeletingAsset(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className={`p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden ${
          isDarkMode
            ? "bg-gradient-to-r from-[#170529] via-[#120824] to-[#0A0314] border-purple-500/20 shadow-xl"
            : "bg-gradient-to-r from-purple-50 via-white to-purple-50/50 border-purple-200 shadow-sm"
        }`}
      >
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Film className="w-5 h-5 text-purple-300" />
            </span>
            <h2 className="text-xl font-black tracking-tight text-white">Media Library &amp; Creative Hub</h2>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              WebP • WebM • Lottie
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl">
            Manage 10s product showreels, motion ads, and lifestyle imagery. Copy direct URLs with 1-click for banners &amp; product pages.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => {
              setMediaMode("upload");
              setShowMediaModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2 transition active:scale-95 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Local File</span>
          </button>

          <button
            onClick={() => {
              setMediaMode("url");
              setShowMediaModal(true);
            }}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 active:scale-95 cursor-pointer ${
              isDarkMode
                ? "border-purple-500/40 text-purple-300 hover:bg-purple-900/30"
                : "border-purple-300 text-purple-800 hover:bg-purple-100"
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            <span>Add Remote URL</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {(
            [
              { id: "ALL", label: "All Assets", count: mediaAssets.length },
              { id: "VIDEO", label: "Videos / Reels", count: mediaAssets.filter((a) => a.type === "VIDEO").length },
              { id: "IMAGE", label: "Images", count: mediaAssets.filter((a) => a.type === "IMAGE").length },
              { id: "SVG", label: "SVGs", count: mediaAssets.filter((a) => a.type === "SVG").length },
              { id: "GIF", label: "GIFs", count: mediaAssets.filter((a) => a.type === "GIF").length },
              { id: "LOTTIE", label: "Lottie", count: mediaAssets.filter((a) => a.type === "LOTTIE").length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMediaFilterTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                mediaFilterTab === tab.id
                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/25"
                  : isDarkMode
                  ? "bg-[#131929] text-slate-400 hover:text-white border border-[#1E2638]"
                  : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  mediaFilterTab === tab.id
                    ? "bg-purple-800 text-purple-200"
                    : isDarkMode
                    ? "bg-slate-800 text-slate-400"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={mediaSearch}
            onChange={(e) => setMediaSearch(e.target.value)}
            placeholder="Search media by title..."
            className={`w-full pl-9 pr-3 py-1.5 rounded-lg text-xs transition border focus:outline-hidden ${
              isDarkMode
                ? "bg-[#0C101C] border-[#1E2638] text-white focus:border-purple-500"
                : "bg-white border-slate-200 text-slate-900 focus:border-purple-500"
            }`}
          />
        </div>
      </div>

      {filteredMediaList.length === 0 ? (
        <div
          className={`p-12 rounded-2xl border text-center space-y-3 ${
            isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200"
          }`}
        >
          <div className="w-14 h-14 mx-auto rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
            <Film className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-sm text-white">No media assets found in this filter</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click &quot;Upload Local File&quot; or &quot;Add Remote URL&quot; to add product promo videos, showreels, or banners.
          </p>
          <button
            onClick={() => {
              setMediaMode("upload");
              setShowMediaModal(true);
            }}
            className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer"
          >
            + Upload First Asset
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMediaList.map((asset) => (
            <div
              key={asset.id}
              className={`group rounded-xl border overflow-hidden flex flex-col justify-between transition hover:shadow-xl ${
                isDarkMode
                  ? "bg-[#101422] border-[#1E2638] hover:border-purple-500/50"
                  : "bg-white border-slate-200 hover:border-purple-300"
              }`}
            >
              <div className="relative w-full h-44 bg-black/40 overflow-hidden flex items-center justify-center">
                {asset.type === "VIDEO" ? (
                  <div
                    className="relative w-full h-full cursor-pointer flex items-center justify-center"
                    onClick={() => setPreviewMediaItem(asset)}
                  >
                    <video
                      src={asset.url}
                      muted
                      loop
                      playsInline
                      onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                        e.currentTarget.currentTime = 0;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent pointer-events-none transition flex items-center justify-center">
                      <span className="p-2.5 rounded-full bg-black/70 text-white backdrop-blur-xs group-hover:scale-110 transition shadow-lg">
                        <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-purple-600 text-white shadow-xs">
                      VIDEO / REEL
                    </span>
                  </div>
                ) : asset.type === "SVG" ? (
                  <div
                    className="w-full h-full p-6 flex items-center justify-center cursor-pointer bg-[#0A0D18]"
                    onClick={() => setPreviewMediaItem(asset)}
                  >
                    <img
                      src={asset.url}
                      alt={asset.title}
                      className="max-h-24 max-w-full object-contain filter drop-shadow group-hover:scale-105 transition"
                    />
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-sky-600 text-white shadow-xs">
                      SVG VECTOR
                    </span>
                  </div>
                ) : asset.type === "LOTTIE" ? (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-4 cursor-pointer bg-gradient-to-br from-[#1A0A2E] to-[#0E061A] text-center"
                    onClick={() => setPreviewMediaItem(asset)}
                  >
                    <Sparkles className="w-9 h-9 text-amber-400 mb-1.5 animate-pulse" />
                    <span className="text-xs font-bold text-amber-300">Lottie Animation</span>
                    <span className="text-[10px] text-slate-400 font-mono">Ultra-light Vector JSON</span>
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-amber-600 text-white shadow-xs">
                      LOTTIE
                    </span>
                  </div>
                ) : (
                  <div
                    className="w-full h-full cursor-pointer overflow-hidden"
                    onClick={() => setPreviewMediaItem(asset)}
                  >
                    <img
                      src={asset.url}
                      alt={asset.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span
                      className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider text-white shadow-xs ${
                        asset.type === "GIF" ? "bg-pink-600" : "bg-emerald-600"
                      }`}
                    >
                      {asset.type}
                    </span>
                  </div>
                )}

                {asset.category && (
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-black/70 text-slate-200 backdrop-blur-xs border border-white/10">
                    {asset.category}
                  </span>
                )}
              </div>

              <div className="p-3.5 space-y-2.5">
                <div>
                  <h4 className="font-bold text-xs truncate text-white group-hover:text-purple-300 transition" title={asset.title}>
                    {asset.title}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono mt-0.5">
                    {asset.fileSize ? (
                      <span>
                        {asset.fileSize > 1024 * 1024
                          ? `${(asset.fileSize / (1024 * 1024)).toFixed(1)} MB`
                          : `${Math.round(asset.fileSize / 1024)} KB`}
                      </span>
                    ) : null}
                    <span>•</span>
                    <span>{new Date(asset.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/40">
                  <button
                    type="button"
                    onClick={() => handleCopyMediaUrl(asset.url)}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-[11px] font-bold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy URL</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewMediaItem(asset)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition cursor-pointer"
                    title="Preview Full Size"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteMedia(asset.id)}
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs transition cursor-pointer"
                    title="Delete Asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showMediaModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-sm">Add New Media Asset</h3>
              </div>
              <button onClick={() => setShowMediaModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/60 border border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMediaMode("upload")}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mediaMode === "upload" ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setMediaMode("url")}
                className={`py-2 rounded-lg transition cursor-pointer ${
                  mediaMode === "url" ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                }`}
              >
                Remote URL / CDN
              </button>
            </div>

            <form onSubmit={handleSaveMedia} className="space-y-3.5 text-xs">
              {mediaMode === "upload" ? (
                <div>
                  <label className="block text-slate-400 font-bold mb-1">
                    Select File (Image, Video, GIF, Lottie JSON) *
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,.json"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        setMediaUploadFile(file);
                        if (!mediaTitleInput) {
                          setMediaTitleInput(file.name.replace(/\.[^/.]+$/, ""));
                        }
                      }
                    }}
                    required
                    className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-purple-600 file:text-white hover:file:bg-purple-500 cursor-pointer p-2 rounded-lg bg-[#0C101C] border border-[#1E2638]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Supports MP4, WebM (under 25MB), WebP, PNG, JPG, GIF, and JSON.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Media URL *</label>
                    <input
                      type="url"
                      value={mediaUrlInput}
                      onChange={(e) => setMediaUrlInput(e.target.value)}
                      placeholder="https://example.com/video.mp4 or banner.webp"
                      required
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Asset Type</label>
                    <select
                      value={mediaTypeInput}
                      onChange={(e: any) => setMediaTypeInput(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                    >
                      <option value="IMAGE">Image (WebP / JPG / PNG)</option>
                      <option value="VIDEO">Video / Showreel (MP4 / WebM)</option>
                      <option value="GIF">GIF Motion</option>
                      <option value="LOTTIE">Lottie Animation JSON</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-400 font-bold mb-1">Asset Title / Name</label>
                <input
                  type="text"
                  value={mediaTitleInput}
                  onChange={(e) => setMediaTitleInput(e.target.value)}
                  placeholder="e.g. Baby Toy Showreel 10s"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Category / Tag</label>
                <select
                  value={mediaCatInput}
                  onChange={(e) => setMediaCatInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                >
                  <option value="PRODUCT">Product Page Asset</option>
                  <option value="SHOWREEL">Video Showreel / Promo (10s)</option>
                  <option value="HERO_BANNER">Hero Banner</option>
                  <option value="PROMO_MOTION">Motion Ads / GIF</option>
                  <option value="ICONS">Icon / Badge</option>
                  <option value="GENERAL">General Media</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setShowMediaModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-400 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingMedia}
                  className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  {isUploadingMedia ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Asset...</span>
                    </>
                  ) : (
                    <span>Save Asset</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewMediaItem && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-[#101422] border border-[#1E2638] rounded-2xl overflow-hidden shadow-2xl space-y-3 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/60">
              <div>
                <h3 className="font-bold text-sm text-white">{previewMediaItem.title}</h3>
                <p className="text-[10px] text-purple-400 font-mono">
                  {previewMediaItem.type} • {previewMediaItem.category || "GENERAL"}
                </p>
              </div>
              <button
                onClick={() => setPreviewMediaItem(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full max-h-[60vh] bg-black/60 rounded-xl overflow-hidden flex items-center justify-center p-2">
              {previewMediaItem.type === "VIDEO" ? (
                <video src={previewMediaItem.url} controls autoPlay playsInline className="max-h-[55vh] max-w-full rounded-lg" />
              ) : previewMediaItem.type === "SVG" ? (
                <div className="p-10 bg-slate-900/60 rounded-lg">
                  <img src={previewMediaItem.url} alt={previewMediaItem.title} className="max-h-60 max-w-full object-contain" />
                </div>
              ) : previewMediaItem.type === "LOTTIE" ? (
                <div className="p-8 text-center space-y-2">
                  <Sparkles className="w-12 h-12 text-amber-400 mx-auto animate-pulse" />
                  <div className="text-sm font-bold text-amber-300">Lottie Animation JSON</div>
                  <code className="block p-2 rounded bg-black/70 text-purple-300 text-xs font-mono break-all select-all">
                    {previewMediaItem.url}
                  </code>
                </div>
              ) : (
                <img src={previewMediaItem.url} alt={previewMediaItem.title} className="max-h-[55vh] max-w-full object-contain rounded-lg" />
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-[11px] text-slate-400 font-mono truncate max-w-md">{previewMediaItem.url}</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyMediaUrl(previewMediaItem.url)}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Asset URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMediaItem(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {assetToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#160B28] border border-rose-500/40 rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-rose-300 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">Delete Media Asset?</h3>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    This permanently deletes &ldquo;{assetToDelete.title}&rdquo;.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingAsset}
                onClick={() => setAssetToDelete(null)}
                className="p-1 rounded hover:bg-white/10 text-purple-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-purple-500/20 text-xs">
              <button
                type="button"
                disabled={deletingAsset}
                onClick={() => setAssetToDelete(null)}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-purple-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAsset}
                onClick={confirmDeleteMedia}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {deletingAsset ? "Deleting..." : "Delete Asset"}
              </button>
            </div>
          </div>
        </div>
      )}

      {mediaToast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-2.5 ${
            mediaToast.type === "ok"
              ? "bg-purple-900/95 text-white border-purple-400/40"
              : "bg-rose-950/95 text-rose-100 border-rose-500/40"
          }`}
        >
          {mediaToast.type === "ok" ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span className="text-xs font-bold">{mediaToast.text}</span>
        </div>
      )}
    </div>
  );
}
