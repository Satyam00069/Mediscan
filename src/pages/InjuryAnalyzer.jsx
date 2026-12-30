import { useEffect, useRef, useState } from "react";
import {
  Camera,
  UploadCloud,
  RefreshCw,
  Trash2,
  Eye,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  X,
  SwitchCamera,
  Aperture,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import SourceBadge from "../components/SourceBadge.jsx";
import ConfidenceBar from "../components/ConfidenceBar.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import { analyzeInjury } from "../api/client.js";
import { useLanguage } from "../context/LanguageContext.jsx";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

function compressImage(file, { maxSide = 1100, quality = 0.85 } = {}) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith("image/") || file.size < 450_000) {
      resolve(file);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const name = (file.name || "injury.jpg").replace(/\.\w+$/, ".jpg");
          resolve(new File([blob], name, { type: "image/jpeg" }));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function InjuryAnalyzer() {
  const { language, t } = useLanguage();
  const inputRef = useRef();
  const cameraFallbackRef = useRef();
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("");

  // Live WebRTC camera state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [facingMode, setFacingMode] = useState("environment");

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          /* ignore */
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const startCamera = async (preferredFacing = facingMode) => {
    setError(null);
    setCameraError(null);
    setCameraReady(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Fallback for browsers without MediaDevices API
      cameraFallbackRef.current?.click();
      return;
    }

    stopCameraStream();
    setCameraOpen(true);
    setCameraStarting(true);

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: preferredFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        // Retry with basic video constraints (common on desktop webcams)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    } catch (err) {
      const msg =
        err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError"
          ? "Camera permission was denied. Please allow camera access in your browser settings."
          : err?.name === "NotFoundError" || err?.name === "DevicesNotFoundError"
            ? "No camera device was detected on this system."
            : err?.message || "Could not start camera.";
      setCameraError(msg);
    } finally {
      setCameraStarting(false);
    }
  };

  // Re-attach stream if video element mounts slightly after stream acquisition
  useEffect(() => {
    if (cameraOpen && streamRef.current && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen, cameraReady]);

  const closeCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError(null);
  };

  const switchCamera = () => {
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    startCamera(next);
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError("Camera feed is not ready yet.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Could not capture frame from camera.");
          return;
        }
        const capturedFile = new File([blob], `camera-injury-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        closeCamera();
        handleFile(capturedFile);
      },
      "image/jpeg",
      0.92
    );
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFileName("");
    setResult(null);
    setError(null);
    setStatus("");
  };

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);
    const lower = (file.name || "").toLowerCase();
    if (!ALLOWED_MIME.has(file.type) && !/\.(jpe?g|png|webp)$/.test(lower)) {
      setError("Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size === 0) {
      setError("Selected file is empty.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image exceeds the 10 MB limit.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setFileName(file.name || "injury-photo");
    setResult(null);
    setLoading(true);
    setStatus("Validating & preparing image…");

    try {
      const compact = await compressImage(file);
      setStatus("Running OpenCV quality check & ML inspection…");
      const data = await analyzeInjury(compact, language);
      setResult(data);
      setStatus("");
    } catch (e) {
      setError(e.response?.data?.detail || "Could not analyze this image. Please try a clearer photo.");
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const qualityBadgeClass = (qStatus) => {
    if (qStatus === "good") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (qStatus === "fair") return "bg-amber-50 text-amber-800 border-amber-200";
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  return (
    <div className="page-enter">
      <TopBar showBack title={t("injury")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">{t("injury")}</h2>
          <p className="text-muted text-xs sm:text-sm mt-1">
            OpenCV image quality validation, lighting/contrast normalization, candidate region
            inspection, and trained injury ML guidance.
          </p>
        </div>

        {/* Upload / Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition ${
            dragging ? "border-primary bg-sky-50" : "border-accent/40 bg-panel"
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-sky-100 text-primary flex items-center justify-center mb-3">
            <UploadCloud size={26} />
          </div>
          <p className="text-sm font-semibold text-ink">
            {loading ? status || "Analyzing image…" : "Drag & drop an injury photo here"}
          </p>
          <p className="text-xs text-muted mt-1">
            Supports JPG, JPEG, PNG, WEBP · max 10 MB · clear, well-lit close-up recommended
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 mt-4">
            <button
              type="button"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
              className="btn-primary text-xs px-5 py-2.5"
            >
              <UploadCloud size={14} />
              {preview ? "Replace Image" : "Upload Photo"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => startCamera(facingMode)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-panel2 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-border/60 transition disabled:opacity-50"
            >
              <Camera size={14} className="text-primary" />
              Use Camera
            </button>
            {preview && (
              <button
                type="button"
                disabled={loading}
                onClick={clearImage}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition disabled:opacity-50"
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={loading}
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <input
            ref={cameraFallbackRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            disabled={loading}
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Preview before or during loading */}
        {preview && !result && (
          <div className="card-surface p-4 flex items-center gap-4">
            <img src={preview} alt="Uploaded preview" className="w-24 h-24 rounded-xl object-cover border border-border" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink truncate">{fileName}</p>
              <p className="text-xs text-muted mt-1">{loading ? status : "Ready"}</p>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {result && (
          <div className="space-y-4 animate-fade-slide-up">
            {result.quality_ok === false && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <AlertTriangle size={16} />
                  <span>Clearer Photo Required</span>
                </div>
                <p className="text-xs text-amber-800">{result.disclaimer}</p>
                {result.quality?.issues?.length > 0 && (
                  <ul className="text-xs text-amber-900 list-disc list-inside space-y-0.5">
                    {result.quality.issues.map((iss, idx) => (
                      <li key={idx}>{iss}</li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mt-1"
                >
                  <RefreshCw size={13} /> Upload a clearer photo
                </button>
              </div>
            )}

            <div className="card-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <SourceBadge source={result.source} />
                  <SeverityBadge level={result.severity} />
                  {result.quality && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${qualityBadgeClass(
                        result.quality.status
                      )}`}
                    >
                      <CheckCircle2 size={11} />
                      Image Quality: {result.quality.status.toUpperCase()} ({result.quality.score}/100)
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs text-muted">Preliminary Visual / ML Category</p>
                <h3 className="text-lg font-extrabold text-ink mt-0.5">{result.injury_type}</h3>
              </div>

              {result.quality_ok !== false && (
                <div>
                  <ConfidenceBar value={result.confidence} size="md" />
                  <p className="text-[10px] text-muted mt-1">
                    Color/texture ML match score — not a clinical diagnosis.
                  </p>
                </div>
              )}
            </div>

            {(result.original_preview || result.processed_preview) && (
              <div className="card-surface p-4 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <Eye size={14} className="text-primary" />
                    OpenCV Image Inspection
                  </p>
                  {result.steps_applied?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {result.steps_applied.map((step) => (
                        <span
                          key={step}
                          className="text-[10px] font-mono bg-panel2 border border-border px-2 py-0.5 rounded-md text-muted"
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.original_preview && (
                    <div className="rounded-xl border border-border p-2 bg-panel2/40">
                      <p className="text-[11px] font-semibold text-muted mb-1.5">Original Image</p>
                      <img
                        src={result.original_preview}
                        alt="Original injury upload"
                        className="w-full max-h-64 object-contain rounded-lg bg-white"
                      />
                    </div>
                  )}
                  {result.processed_preview && (
                    <div className="rounded-xl border border-border p-2 bg-panel2/40">
                      <p className="text-[11px] font-semibold text-muted mb-1.5">
                        OpenCV Preprocessed{" "}
                        {result.roi_box ? "• Candidate ROI Detected" : "• No distinct ROI box"}
                      </p>
                      <img
                        src={result.processed_preview}
                        alt="OpenCV processed injury"
                        className="w-full max-h-64 object-contain rounded-lg bg-white"
                      />
                    </div>
                  )}
                </div>

                {result.quality?.metrics && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="rounded-lg bg-panel2/60 px-2.5 py-1.5">
                      <span className="text-muted">Resolution: </span>
                      <span className="font-bold text-ink">
                        {result.quality.metrics.width}×{result.quality.metrics.height}
                      </span>
                    </div>
                    <div className="rounded-lg bg-panel2/60 px-2.5 py-1.5">
                      <span className="text-muted">Blur Score: </span>
                      <span className="font-bold text-ink">{result.quality.metrics.blur_score}</span>
                    </div>
                    <div className="rounded-lg bg-panel2/60 px-2.5 py-1.5">
                      <span className="text-muted">Brightness: </span>
                      <span className="font-bold text-ink">{result.quality.metrics.brightness}</span>
                    </div>
                    <div className="rounded-lg bg-panel2/60 px-2.5 py-1.5">
                      <span className="text-muted">Contrast: </span>
                      <span className="font-bold text-ink">{result.quality.metrics.contrast}</span>
                    </div>
                  </div>
                )}

                {result.visual_observations?.length > 0 && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs font-bold text-ink mb-1">Factual Visual Observations</p>
                    <ul className="text-xs text-muted space-y-1">
                      {result.visual_observations.map((obs, idx) => (
                        <li key={idx}>• {obs}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card-surface p-4">
                <p className="text-xs font-bold text-ink mb-2">General First-Aid & Next Steps</p>
                <ul className="text-xs text-muted space-y-1.5">
                  {(result.treatment_suggestions || []).map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-secondary font-bold">✓</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {result.probabilities?.length > 0 && (
                <div className="card-surface p-4">
                  <p className="text-xs font-bold text-ink mb-2">Model Class Breakdown</p>
                  <div className="space-y-2">
                    {result.probabilities.slice(0, 4).map((p, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-[11px] mb-0.5">
                          <span className="font-medium text-ink">{p.injury_type}</span>
                        </div>
                        <ConfidenceBar value={p.confidence} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 flex items-start gap-2 text-xs text-rose-900">
              <ShieldAlert size={15} className="text-rose-600 shrink-0 mt-0.5" />
              <span>
                <strong>Seek urgent medical assessment</strong> for uncontrolled bleeding, suspected
                fracture or deformity, deep puncture wounds, head/neck trauma, numbness, or signs
                of spreading infection.
              </span>
            </div>

            <MedicalDisclaimer text={result.disclaimer} />
          </div>
        )}
      </div>

      {/* Live WebRTC Camera Capture Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-border shadow-float overflow-hidden animate-fade-slide-up">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-panel2/60">
              <div className="flex items-center gap-2">
                <Camera size={16} className="text-primary" />
                <h3 className="text-sm font-bold text-ink">Capture Injury Photo</h3>
              </div>
              <button
                type="button"
                onClick={closeCamera}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-white"
                aria-label="Close camera"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {cameraError ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center space-y-3">
                  <AlertTriangle size={24} className="text-rose-600 mx-auto" />
                  <p className="text-xs text-rose-800 leading-relaxed">{cameraError}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="btn-primary text-xs px-4 py-2"
                    >
                      Retry Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeCamera();
                        cameraFallbackRef.current?.click();
                      }}
                      className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-panel2"
                    >
                      Choose Photo Instead
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video flex items-center justify-center">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {cameraStarting && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70 text-white text-xs font-semibold">
                        Starting camera…
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-muted text-center">
                    Hold steady in bright, even light and center the area before capturing.
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={switchCamera}
                      disabled={cameraStarting}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-panel2 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-border/60 disabled:opacity-50"
                    >
                      <SwitchCamera size={14} /> Switch Camera
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={closeCamera}
                        className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={captureFromCamera}
                        disabled={!cameraReady || cameraStarting}
                        className="btn-primary text-xs px-5 py-2"
                      >
                        <Aperture size={14} /> Capture Photo
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
