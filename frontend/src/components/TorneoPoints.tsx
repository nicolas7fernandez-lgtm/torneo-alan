import { db, doc, setDoc, increment } from '../lib/firebase';
import { logHistory } from '../lib/history';
import { useCanjes } from '../hooks/useScores';
import ChangeHistory from './ChangeHistory';
import type { Player, PlayerScore } from '../types';

// Canjes live in their own doc. Canjear never lowers a sport's torneo total:
// it only counts how many of those points each player has used.
async function canjear(player: Player, disponibles: number) {
  if (disponibles <= 0) return;
  await setDoc(doc(db, 'scores', 'canjes'), { [player]: increment(1) }, { merge: true });
  await logHistory('canjes', `canjeó 1 punto de torneo de ${player}`);
}

async function deshacer(player: Player, canjeados: number) {
  if (canjeados <= 0) return;
  await setDoc(doc(db, 'scores', 'canjes'), { [player]: increment(-1) }, { merge: true });
  await logHistory('canjes', `deshizo 1 canje de ${player}`);
}

function PlayerColumn({ player, total, canjeados }: { player: Player; total: number; canjeados: number }) {
  const disponibles = Math.max(0, total - canjeados);
  const isNico = player === 'nico';
  const color = isNico ? 'text-violet-300' : 'text-sky-300';
  const tag = isNico ? 'bg-violet-900/60 text-violet-300 border-violet-700/40' : 'bg-sky-900/60 text-sky-300 border-sky-700/40';
  const btn = isNico ? 'bg-violet-700 hover:bg-violet-600' : 'bg-sky-700 hover:bg-sky-600';

  return (
    <div className="flex-1 text-center flex flex-col items-center gap-1">
      <div className={`text-5xl font-black drop-shadow ${color}`}>{total}</div>
      <div className="text-xs text-gray-300">{isNico ? 'Nico' : 'Alan'}</div>
      <div className={`text-xs px-2 py-0.5 rounded-full border ${tag}`}>{canjeados} canjeados</div>
      <div className="text-xs text-gray-400">{disponibles} disponibles</div>
      <button
        onClick={() => canjear(player, disponibles)}
        disabled={disponibles <= 0}
        className={`mt-2 w-full py-3 rounded-2xl font-bold text-white active:scale-95 transition-transform disabled:opacity-30 disabled:active:scale-100 ${btn}`}
      >
        Canjear
      </button>
      {canjeados > 0 && (
        <button
          onClick={() => deshacer(player, canjeados)}
          className="w-full py-1.5 rounded-xl text-gray-300 text-xs bg-black/40 border border-white/10 active:bg-black/60 active:scale-95 transition-transform"
        >
          Deshacer
        </button>
      )}
    </div>
  );
}

export default function TorneoPoints({ totals }: { totals: PlayerScore }) {
  const canjes = useCanjes();

  return (
    <>
      <div className="bg-black/50 backdrop-blur-md rounded-2xl p-5 border border-white/10 space-y-3">
        <div className="text-center">
          <div className="text-xs text-green-500/60 uppercase tracking-widest">Puntos de torneo</div>
          <div className="text-xs text-gray-500 mt-0.5">Total de todos los deportes</div>
        </div>
        <div className="flex gap-4 items-start">
          <PlayerColumn player="nico" total={totals.nico} canjeados={canjes.nico} />
          <div className="text-white/20 text-2xl pt-3">—</div>
          <PlayerColumn player="alan" total={totals.alan} canjeados={canjes.alan} />
        </div>
      </div>
      <ChangeHistory sport="canjes" />
    </>
  );
}
