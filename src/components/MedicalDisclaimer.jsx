import { ShieldAlert, AlertTriangle } from "lucide-react";

export default function MedicalDisclaimer({
  text = "MediScan AI provides informational and preliminary assessment support only. It does not provide medical diagnoses, prescribe treatments, or replace qualified healthcare professionals.",
  emergency = "",
  className = "",
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {emergency ? (
        <div className="flex items-start gap-2.5 rounded-xl2 border border-red-200 bg-red-50/90 p-3.5 text-red-900">
          <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-red-800">Urgent Care Warning</p>
            <p className="mt-0.5">{emergency}</p>
          </div>
        </div>
      ) : null}

      <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-amber-900">
        <ShieldAlert size={14} className="text-amber-600 shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
