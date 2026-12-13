interface HeroBannerProps {
  signedIn: boolean;
}

export function HeroBanner({ signedIn }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/90 bg-hero-blend px-7 py-10 shadow-soft sm:px-12 sm:py-14">
      <div className="relative max-w-2xl">
        <p className="inline-flex rounded-full bg-white/85 border border-white px-4 py-1 text-[11px] font-semibold tracking-[0.18em] text-pista-800 uppercase shadow-sm">
          Concerts · Conferences · Sports · Theatre
        </p>
        <h1 className="mt-5 font-serif text-4xl leading-[1.06] font-bold text-pista-950 sm:text-5xl">
          Your next great evening
          <br />
          is <span className="text-blend italic font-semibold pr-1">one ticket away.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm text-pista-900/85 sm:text-base">
          {signedIn
            ? "Pick an event, choose how many seats you want and you're in."
            : 'Sign in to browse upcoming events, choose your seats and keep every booking in one place.'}
        </p>
      </div>
    </section>
  );
}
