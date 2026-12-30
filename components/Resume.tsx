import { Download } from "lucide-react";
import { isPlaceholder } from "@/lib/placeholder";

/** Download button. Until a CV file is added it is shown, but cannot be clicked. */
export function Resume({ file, label, className }: { file: string; label: string; className: string }) {
  const inner = (
    <>
      <Download size={15} aria-hidden />
      {label}
    </>
  );
  return isPlaceholder(file) ? (
    <span aria-disabled="true" title={file} className={`${className} cursor-not-allowed opacity-60`}>{inner}</span>
  ) : (
    <a href={file} download className={className}>{inner}</a>
  );
}
