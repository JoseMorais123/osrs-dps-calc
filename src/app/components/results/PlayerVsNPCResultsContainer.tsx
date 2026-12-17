import React from 'react';
import { observer } from 'mobx-react-lite';
import AutoHeight from '@/app/components/generic/AutoHeight';
import PlayerVsNPCResultsTable from '@/app/components/results/PlayerVsNPCResultsTable';
import ResultsExpandToggle from '@/app/components/results/playerVsNpc/ResultsExpandToggle';
import { useStore } from '@/state/RootStore';
import { CalcStoreContext } from '@/state/CalcStore';
import { MonsterContext } from '@/state/MonsterStore';
import { npcLabel } from '@/utils';

const ResultsCard: React.FC<{ title: string }> = ({ title }) => (
  <div
    className="sm:rounded shadow-lg bg-tile dark:bg-dark-300"
  >
    <div
      className="px-4 py-3.5 border-b-body-400 bg-body-100 dark:bg-dark-400 dark:border-b-dark-200 border-b md:rounded md:rounded-bl-none md:rounded-br-none flex justify-between items-center"
    >
      <h2 className="font-serif text-lg tracking-tight font-bold dark:text-white flex items-center gap-2">
        {title}
      </h2>
    </div>
    <AutoHeight
      duration={200}
      height="auto"
    >
      <div className="overflow-x-auto max-w-[100vw]">
        <PlayerVsNPCResultsTable />
      </div>
    </AutoHeight>
    <ResultsExpandToggle />
  </div>
);

/**
 * One results table per NPC, each covering every loadout.
 */
const ResultsContainer: React.FC = observer(() => {
  const root = useStore();
  const multiple = root.extras.length > 0;

  return (
    <div className="grow basis-1/4 md:mt-9 flex flex-col gap-4">
      <ResultsCard title={multiple ? `NPC 1: ${npcLabel(root.monster.definition)}` : 'Results'} />
      {root.extras.map((extra, i) => (
        <MonsterContext.Provider key={extra.id} value={extra.monster}>
          <CalcStoreContext.Provider value={extra.calc}>
            <ResultsCard title={`NPC ${i + 2}: ${npcLabel(extra.monster.definition)}`} />
          </CalcStoreContext.Provider>
        </MonsterContext.Provider>
      ))}
    </div>
  );
});

export default ResultsContainer;
