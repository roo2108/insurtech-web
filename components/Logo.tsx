interface Props {
  className?: string;
  height?: number;
}

export default function Logo({ className = "", height = 36 }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt="Bipo"
      height={height}
      style={{ height, width: "auto" }}
      className={className}
    />
  );
}
