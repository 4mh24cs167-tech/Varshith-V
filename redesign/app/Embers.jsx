// Fixed positions keep server and client markup identical.
export default function Embers() {
  return (
    <div className="embers" aria-hidden="true">
      {Array.from({ length: 30 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 99) + "%",
            width: 1 + (i % 3) + "px",
            "--wind": ((i * 13) % 21) - 10 + "vw",
            "--rise": -30 - ((i * 17) % 58) + "svh",
            animationDelay: -((i * 2.73) % 9) + "s",
            animationDuration: 7 + ((i * 3) % 8) + "s",
          }}
        />
      ))}
    </div>
  );
}
