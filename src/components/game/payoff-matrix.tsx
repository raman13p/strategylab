import type { PayoffMatrix } from "@/lib/scoring/practice";

interface Props {
  matrix: PayoffMatrix;
  userMove?: "cooperate" | "compete";
  botMove?: "cooperate" | "compete";
}

export function PayoffMatrixDisplay({ matrix, userMove, botMove }: Props) {
  function cell(r: "cooperate" | "compete", c: "cooperate" | "compete") {
    const key =
      r === "cooperate" && c === "cooperate"
        ? "CC"
        : r === "cooperate" && c === "compete"
        ? "CD"
        : r === "compete" && c === "cooperate"
        ? "DC"
        : "DD";
    const [u, b] = matrix[key];
    const highlight = userMove === r && botMove === c;
    return (
      <td
        key={key}
        className={`border border-border-default px-3 py-2 text-center text-body tabular-nums ${
          highlight ? "bg-brand-accent/10 font-medium" : ""
        }`}
      >
        <span className="text-text-primary">{u}</span>
        <span className="text-text-tertiary"> / </span>
        <span className="text-text-secondary">{b}</span>
      </td>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-body-sm">
        <thead>
          <tr>
            <th className="px-3 py-2" />
            <th className="border border-border-default px-3 py-2 text-center font-medium text-text-secondary">
              Bot: Cooperate
            </th>
            <th className="border border-border-default px-3 py-2 text-center font-medium text-text-secondary">
              Bot: Compete
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th className="border border-border-default px-3 py-2 text-left font-medium text-text-secondary">
              You: Cooperate
            </th>
            {cell("cooperate", "cooperate")}
            {cell("cooperate", "compete")}
          </tr>
          <tr>
            <th className="border border-border-default px-3 py-2 text-left font-medium text-text-secondary">
              You: Compete
            </th>
            {cell("compete", "cooperate")}
            {cell("compete", "compete")}
          </tr>
        </tbody>
      </table>
      <p className="mt-1 text-caption text-text-tertiary">You / Bot points per round</p>
    </div>
  );
}
