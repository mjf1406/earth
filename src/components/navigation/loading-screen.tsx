export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background text-foreground">
      <img
        src="/favicon.svg"
        alt=""
        className="h-24 w-24 animate-[spin_8s_linear_infinite] select-none"
        draggable={false}
      />
      <p className="mt-6 font-heading text-lg tracking-wide">Loading...</p>
    </div>
  )
}
