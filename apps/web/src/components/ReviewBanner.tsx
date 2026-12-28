export function ReviewBanner({ label, reviewed }: { label: string; reviewed: boolean }) {
  if (reviewed) return null;
  return (
    <p className="banner" role="note">
      <strong>{label}.</strong> Drafted with AI assistance and not yet reviewed by a teacher or checked for rights. Shared for pilot use only.
    </p>
  );
}
