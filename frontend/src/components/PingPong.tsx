import { db, doc, increment, setDoc, updateDoc } from '../lib/firebase';
import { logHistory } from '../lib/history';
import { usePingPong } from '../hooks/useScores';
import { playScoreSound } from '../hooks/useScoreSound';
import ChangeHistory from './ChangeHistory';
import type { Player } from '../types';

const FECHAS_PER_TORNEO = 10;

async function addPoint(player: Player, data: ReturnType<typeof usePingPong>) {
  playScoreSound(player);
  const ref = doc(db, 'scores', 'pingpong');
  const newFechas = { ...data.fechas, [player]: data.fechas[player] + 1 };
  const newTorneos = { ...data.torneos };
  if (newFechas[player] >= FECHAS_PER_TORNEO) {
    newTorneos[player] += 1;
    newFechas.nico = 0;
    newFechas.alan = 0;
    await setDoc(ref, { fechas: newFechas, torneos: newTorneos }, { merge: true });
    await logHistory('pingpong', `+1 fecha para ${player} → torneo! ambos a 0`);
  } else {
    await setDoc(ref, { fechas: newFechas, torneos: newTorneos }, { merge: true });
    await logHistory('pingpong', `+1 fecha para ${player}`);
  }
}

async function removePoint(player: Player, current: number) {
  if (current <= 0) return;
  await updateDoc(doc(db, 'scores', 'pingpong'), { [`fechas.${player}`]: increment(-1) });
  await logHistory('pingpong', `-1 fecha para ${player}`);
}

export default function PingPong() {
  const data = usePingPong();

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-bold text-center text-pink-400 drop-shadow">🏓 Ping Pong</h1>

      <div className="bg-black/45 backdrop-blur-md rounded-2xl p-4 space-y-2 border border-white/10">
        <h2 className="text-xs text-green-500/60 uppercase tracking-widest text-center">Torneos ganados</h2>
        <div className="flex justify-around items-center">
          <div className="text-center">
            <div className="text-5xl font-black text-violet-300 drop-shadow">{data.torneos.nico}</div>
            <div className="text-xs text-gray-300">Nico</div>
          </div>
          <div className="text-white/20 text-3xl">—</div>
          <div className="text-center">
            <div className="text-5xl font-black text-sky-300 drop-shadow">{data.torneos.alan}</div>
            <div className="text-xs text-gray-300">Alan</div>
          </div>
        </div>
      </div>

      <div className="bg-black/45 backdrop-blur-md rounded-2xl p-6 space-y-3 border border-white/10">
        <h2 className="text-xs text-green-500/60 uppercase tracking-widest text-center">
          Fechas del ciclo actual (a {FECHAS_PER_TORNEO})
        </h2>
        <div className="flex justify-around items-center">
          <div className="text-center">
            <div className="text-6xl font-black text-violet-300 drop-shadow">{data.fechas.nico}</div>
            <div className="text-sm text-gray-300">Nico</div>
          </div>
          <div className="text-white/20 text-3xl">—</div>
          <div className="text-center">
            <div className="text-6xl font-black text-sky-300 drop-shadow">{data.fechas.alan}</div>
            <div className="text-sm text-gray-300">Alan</div>
          </div>
        </div>
        <div className="space-y-2">
          {(['nico', 'alan'] as const).map(p => (
            <div key={p}>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{p === 'nico' ? 'Nico' : 'Alan'}</span><span>{data.fechas[p]}/{FECHAS_PER_TORNEO}</span>
              </div>
              <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${p === 'nico' ? 'bg-violet-500' : 'bg-sky-500'}`} style={{ width: `${(data.fechas[p] / FECHAS_PER_TORNEO) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex flex-col gap-1 flex-1">
          <button onClick={() => addPoint('nico', data)} className="w-full py-4 rounded-2xl bg-violet-700 hover:bg-violet-600 text-white font-bold text-lg active:scale-95 transition-transform">+1 Nico</button>
          <button onClick={() => removePoint('nico', data.fechas.nico)} className="w-full py-2 rounded-xl bg-black/40 border border-white/10 text-gray-300 text-sm active:bg-black/60 active:scale-95 transition-transform">−1 Nico</button>
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <button onClick={() => addPoint('alan', data)} className="w-full py-4 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white font-bold text-lg active:scale-95 transition-transform">+1 Alan</button>
          <button onClick={() => removePoint('alan', data.fechas.alan)} className="w-full py-2 rounded-xl bg-black/40 border border-white/10 text-gray-300 text-sm active:bg-black/60 active:scale-95 transition-transform">−1 Alan</button>
        </div>
      </div>

      <ChangeHistory sport="pingpong" />
    </div>
  );
}
