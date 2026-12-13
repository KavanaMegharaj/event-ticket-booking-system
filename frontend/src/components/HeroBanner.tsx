interface HeroBannerProps {
  signedIn: boolean;
}

export function HeroBanner({ signedIn }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-pista-200/80 bg-blend px-6 py-10 shadow-soft sm:px-12 sm:py-12">
      {/* Soft orbs: green over pink and pink over green, so the two colours melt together. */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-blush-200/80 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 left-1/3 w-72 h-72 rounded-full bg-pista-200/80 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-2xl">
        <p className="inline-flex rounded-full bg-white/80 border border-blush-200 px-3.5 py-1 text-xs font-semibold tracking-widest text-pista-800 uppercase shadow-sm">
          Concerts · Conferences · Sports · Theatre
        </p>
        <h1 className="mt-4 text-3xl leading-[1.08] font-bold text-pista-950 sm:text-5xl">
          Your next great evening is{' '}
          <span className="text-blend italic pr-1">one ticket away.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm text-pista-800/90 sm:text-base">
          {signedIn
            ? "Pick an event, choose how many seats you want and you're in."
            : 'Sign in to browse upcoming events, choose your seats and keep every booking in one place.'}
        </p>
      </div>
    </section>
  );
}
