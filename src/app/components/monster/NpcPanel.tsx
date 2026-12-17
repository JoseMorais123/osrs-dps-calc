import React from 'react';
import { observer } from 'mobx-react-lite';
import MonsterContainer from '@/app/components/monster/MonsterContainer';
import { useStore } from '@/state/RootStore';
import { MonsterContext } from '@/state/MonsterStore';
import { CalcStoreContext } from '@/state/CalcStore';

/**
 * Shows the editor for whichever NPC is selected.
 */
const NpcPanel: React.FC = observer(() => {
  const root = useStore();
  const extra = root.activeNpc > 0 ? root.extras[root.activeNpc - 1] : undefined;

  if (!extra) {
    return <MonsterContainer />;
  }

  return (
    <MonsterContext.Provider key={extra.id} value={extra.monster}>
      <CalcStoreContext.Provider value={extra.calc}>
        <MonsterContainer />
      </CalcStoreContext.Provider>
    </MonsterContext.Provider>
  );
});

export default NpcPanel;
