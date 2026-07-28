export default function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
      <div className="absolute inset-0 bg-grid-fade bg-[length:42px_42px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]" />
      <div className="absolute -top-40 -left-40 h-[32rem] w-[32rem] animate-blob rounded-full bg-cyan/10 blur-[110px]" />
      <div className="absolute top-1/3 -right-40 h-[28rem] w-[28rem] animate-blob rounded-full bg-emerald/10 blur-[110px] [animation-delay:4s]" />
      <div className="absolute bottom-0 left-1/4 h-[24rem] w-[24rem] animate-blob rounded-full bg-cyan/5 blur-[110px] [animation-delay:8s]" />
    </div>
  );
}
