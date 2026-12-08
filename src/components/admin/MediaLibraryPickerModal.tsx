"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Image as ImageIcon, RefreshCw, Search, Upload, X } from "lucide-react";

interface MediaAssetItem {
  id: string;
  title: string;
  url: string;
  type: string;
  category?: string | null;
}

interface MediaLibraryPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (urls: string[]) => void;
  initialAssets?: MediaAssetItem[];
  isDarkMode?: boolean;
  multiple?: boolean;
}

export default function MediaLibraryPickerModal({
  isOpen,
  onClose,
  onSelect,
  initialAssets = [],
  isDarkMode = true,
  multiple = true,
}: MediaLibraryPickerModalProps) {
  const [assets, setAssets] = useState<MediaAssetItem[]>(initialAssets);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      if (res.ok && Array.isArray(data.assets)) {
        setAssets(data.assets);
      }
    } catch {
      // Keep initialAssets on network error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setSelectedUrls([]);
    setUploadError(null);
    fetchMedia();
  }, [isOpen]);

  const imageAssets = useMemo(() => {
    return assets.filter((a) => {
      const isImageLike = !a.type || a.type === "IMAGE" || a.type === "GIF" || a.type === "SVG";
      if (!isImageLike) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        a.title?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q) ||
        a.url?.toLowerCase().includes(q)
      );
    });
  }, [assets, search]);

  if (!isOpen) return null;

  const toggleUrl = (url: string) => {
    if (!multiple) {
      onSelect([url]);
      onClose();
      return;
    }
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url]
    );
  };

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name.replace(/\.[^/.]+$/, ""));
      formData.append("category", "PRODUCT");

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.asset) {
        setAssets((prev) => [data.asset, ...prev]);
        if (multiple) {
          setSelectedUrls((prev) => [...prev, data.asset.url]);
        } else {
          onSelect([data.asset.url]);
          onClose();
        }
      } else {
        setUploadError(data.message || "Failed to upload image.");
      }
    } catch (err: any) {
      setUploadError(err?.message || "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleConfirm = () => {
    if (selectedUrls.length === 0) return;
    onSelect(selectedUrls);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div
        className={`border rounded-2xl max-w-3xl w-full shadow-2xl flex flex-col max-h-[88vh] ${
          isDarkMode
            ? "bg-[#131929] border-[#1E2638] text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-800/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-black text-sm">Pick from Media Library</h4>
              <p className="text-[11px] text-slate-400">
                {multiple
                  ? "Select one or more images or upload a new file directly"
                  : "Click an image to select it"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800/50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 sm:p-4 border-b border-slate-800/40 flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media by title or category..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-indigo-500 ${
                isDarkMode
                  ? "bg-[#0C101C] border-[#1E2638] text-white"
                  : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
          </div>

          <label className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition shrink-0">
            {uploading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? "Uploading..." : "Upload New"}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
              onChange={handleQuickUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={fetchMedia}
            disabled={loading}
            className={`p-2 rounded-xl border text-xs cursor-pointer ${
              isDarkMode
                ? "border-[#1E2638] bg-[#0C101C] text-slate-300 hover:text-white"
                : "border-slate-200 bg-slate-50 text-slate-700"
            }`}
            title="Refresh Media Library"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {uploadError && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
            {uploadError}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4">
          {imageAssets.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              {loading ? "Loading media assets..." : "No matching images found in Media Library."}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {imageAssets.map((asset) => {
                const isSelected = selectedUrls.includes(asset.url);
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => toggleUrl(asset.url)}
                    className={`group relative rounded-xl overflow-hidden border text-left transition cursor-pointer ${
                      isSelected
                        ? "border-indigo-500 ring-2 ring-indigo-500/40"
                        : isDarkMode
                        ? "border-[#1E2638] hover:border-slate-600 bg-[#0C101C]"
                        : "border-slate-200 hover:border-slate-400 bg-slate-50"
                    }`}
                  >
                    <div className="aspect-square bg-slate-900 overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.title || "Media asset"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <div className="p-2">
                      <p className="text-[11px] font-bold truncate">{asset.title}</p>
                      <p className="text-[10px] text-slate-400 uppercase">{asset.category || "GENERAL"}</p>
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 border-t border-slate-800/40 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-slate-400">
            {multiple
              ? `${selectedUrls.length} image${selectedUrls.length === 1 ? "" : "s"} selected`
              : "Click any image to apply"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            {multiple && (
              <button
                type="button"
                disabled={selectedUrls.length === 0}
                onClick={handleConfirm}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                Use Selected ({selectedUrls.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
