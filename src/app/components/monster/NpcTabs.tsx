import React from 'react';
import { observer } from 'mobx-react-lite';
import { IconX } from '@tabler/icons-react';
import { useStore } from '@/state/RootStore';
import { npcLabel } from '@/utils';

const NpcTabs: React.FC = observer(() => {
  const root = useStore();
  if (root.extras.length === 0) {
    return null;
  }

  const tabs = [root.monster, ...root.extras.map((e) => e.monster)];

  return (
    <div className="flex flex-wrap gap-1 px-2 pt-2 bg-dark-500 rounded-t-lg border-b border-dark-200">
      {tabs.map((monster, position) => {
        const active = root.activeNpc === position;
        return (
          <div
            // eslint-disable-next-line react/no-array-index-key
            key={position}
            className={`flex items-center rounded-t text-xs ${active ? 'bg-orange-400 text-white' : 'bg-dark-400 text-gray-300 hover:bg-dark-300'}`}
          >
            <button
              type="button"
              className="px-3 py-1.5 max-w-[11rem] truncate"
              title={npcLabel(monster.definition)}
              onClick={() => root.selectNpc(position)}
            >
              {`${position + 1}. ${npcLabel(monster.definition)}`}
            </button>
            {position > 0 && (
              <button
                type="button"
                className="pr-2 opacity-70 hover:opacity-100"
                title="Remove this NPC"
                aria-label="Remove this NPC"
                onClick={() => root.removeNpc(position - 1)}
              >
                <IconX size={14} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
});

export default NpcTabs;
