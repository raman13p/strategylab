import type { Move } from "@/lib/strategies/types";
import { MoveIcon } from "./move-icon";

interface RoundRecord {
  round: number;
  userMove: Move;
  botMove: Move;
  userPoints: number;
  botPoints: number;
}

interface Props {
  rounds: RoundRecord[];
}

export function MoveHistory({ rounds }: Props) {
  if (rounds.length === 0) {
    return (
      <p className="text-body-sm text-text-tertiary">No rounds played yet.</p>
    );
  }

  const totalUser = rounds.reduce((s, r) => s + r.userPoints, 0);
  const totalBot = rounds.reduce((s, r) => s + r.botPoints, 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-body-sm">
        <thead>
          <tr className="border-b border-border-subtle">
            <th className="py-2 pr-4 text-left text-label text-text-tertiary uppercase tracking-widest">
              Rnd
            </th>
            <th className="py-2 pr-4 text-left text-label text-text-tertiary uppercase tracking-widest">
              You
            </th>
            <th className="py-2 pr-4 text-left text-label text-text-tertiary uppercase tracking-widest">
              Bot
            </th>
            <th className="py-2 pr-4 text-right text-label text-text-tertiary uppercase tracking-widest">
              Your pts
            </th>
            <th className="py-2 text-right text-label text-text-tertiary uppercase tracking-widest">
              Bot pts
            </th>
          </tr>
        </thead>
        <tbody>
          {rounds.map((r) => (
            <tr key={r.round} className="border-b border-border-subtle/50">
              <td className="py-1.5 pr-4 text-text-tertiary tabular-nums">{r.round + 1}</td>
              <td className="py-1.5 pr-4">
                <MoveIcon move={r.userMove} size={14} />
              </td>
              <td className="py-1.5 pr-4">
                <MoveIcon move={r.botMove} size={14} />
              </td>
              <td className="py-1.5 pr-4 text-right tabular-nums text-text-primary">
                {r.userPoints}
              </td>
              <td className="py-1.5 text-right tabular-nums text-text-secondary">
                {r.botPoints}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-border-default">
            <td colSpan={3} className="py-2 pr-4 text-label text-text-tertiary uppercase tracking-widest">
              Total
            </td>
            <td className="py-2 pr-4 text-right tabular-nums font-medium text-text-primary">
              {totalUser}
            </td>
            <td className="py-2 text-right tabular-nums text-text-secondary">
              {totalBot}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
