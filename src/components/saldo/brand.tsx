export function Brand() {
  return (
    <div className="flex items-center gap-3" aria-label="Saldo de Viagem">
      <svg aria-hidden="true" viewBox="0 0 44 44" className="size-10 shrink-0" fill="none">
        <rect width="44" height="44" rx="14" className="fill-primary" />
        <path
          d="M12 28.5c4.5 4.5 15.5 4.5 20-1.5 3.2-4.3.2-9-4.5-9H16"
          className="stroke-primary-foreground"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="13" cy="17.5" r="3" className="fill-accent" />
        <circle cx="31.5" cy="29.5" r="2.5" className="fill-primary-foreground" />
      </svg>
      <div className="leading-none">
        <span className="block font-display text-[1.75rem] font-semibold tracking-[-0.04em]">
          saldo
        </span>
        <span className="mt-1 block text-[0.65rem] font-bold tracking-[0.19em] text-muted-foreground uppercase">
          de viagem
        </span>
      </div>
    </div>
  );
}
