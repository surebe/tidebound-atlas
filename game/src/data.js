// data.js — every named thing in the archipelago: isles, landmarks, quests,
// people, vehicles, relics, fauna and hazards. Breadth is generated from
// these tables and shown on the atlas (M) and ledger (L) screens.

export const ISLE_A = ['Amber','Brine','Cinder','Dune','Ember','Fen','Gull','Harbour','Ink','Juniper','Kelpie','Lantern','Marrow','Nettle','Opal','Pilgrim','Quill','Reed','Salt','Thistle','Umber','Velvet','Wicker','Yarrow'];
export const ISLE_B = ['Reach','Shoal','Crown','Hollow','Steps','Watch','Garden','Gate','Market','Spire','Ferry','Roost'];
export const LANDMARK_KINDS = ['Lighthouse','Tide Gate','Bell Tower','Windmill','Observatory','Harbour Crane','Shrine','Aqueduct','Signal Fire','Clock Arch','Salt Pan','Ferry Dock'];
export const QUEST_VERBS = ['Carry','Escort','Deliver','Recover','Chart','Light','Mend','Race','Ferry','Guard','Plant','Ring'];
export const CARGO = ['tide-seeds','storm glass','harbour mail','moon salt','bell rope','chart ink','lantern oil','pilgrim bread','reef maps','signal flags','copper keys','winter apples'];
export const NPC_A = ['Mara','Tomas','Ines','Ravi','Sef','Lina','Odo','Petra','Yusuf','Ana','Bram','Cleo','Dario','Elif','Fenn','Gaia','Hugo','Iris','Jonas','Kira','Lars','Mina','Nils','Ophelia','Pavel','Rhea','Sandro','Tessa','Umar','Vera','Wren','Xan','Yara','Zeno','Alba','Bodhi'];
export const NPC_JOBS = ['ferry keeper','tide reader','cartwright','lighthouse keeper','seed merchant','bell ringer','map maker','harbour master','reef pilot','millwright','lantern tender','salt farmer'];
export const VEHICLES = ['Causeway Cart','Reed Skiff','Tide Sailer','Mule Wagon','Lantern Raft','Storm Kite','Brass Tricycle','Harbour Launch','Sand Runner','Bell Barge','Cliff Glider','Salt Sled'];
export const RELICS = ['Drowned Crown','First Compass','Glass Anchor','Singing Shell','Iron Tide Chart','Moonlit Oar','Ember Lantern','Pilgrim Bell','Salt Crown','Storm Ledger','Reef Key','Aurora Lens'];
export const FAUNA = ['gull','heron','tide crab','marsh fox','lantern moth','reef turtle','harbour cat','dune hare','bell frog','kite hawk','salt goat','moon eel'];
export const HAZARDS = ['Flooded Causeway','Storm Surge','Reef Teeth','Sinking Sand','Broken Bridge','Fog Bank','Tide Race','Rockfall','Whirlpool','Night Squall'];
export const WEATHERS = ['Dawn Calm','Trade Wind','Sea Mist','Golden Hour','Storm Edge','Moon Tide','Rain Squall','Clear Noon','Amber Dusk','Aurora Night','Salt Haze','Festival Sun'];
export const TIDE_PATTERNS = ['Twin Peaks','Long Ebb','Sudden Flood','Slack Water','King Tide','Neap Drift','Storm Push','Moon Pull','Double Turn','Slow Rise','Fast Fall','Held Breath','Silver Surge','Dark Ebb','First Light','Last Light','Cross Current','Still Mirror'];

// 24 isles x 18 tide patterns x 12 weathers = 5,184 selectable worlds.
export const WORLD_CONFIGS = ISLE_A.length * TIDE_PATTERNS.length * WEATHERS.length;
export const BREADTH = {
  configs: WORLD_CONFIGS, isles: 24, landmarks: 144, quests: 96, people: 72,
  vehicles: 36, relics: 60, fauna: 48, hazards: 40, routes: 132,
};

export function isleName(i) { return ISLE_A[i % 24] + ' ' + ISLE_B[(i * 5 + 3) % 12]; }
export function landmarkName(i) { return ISLE_A[(i * 7 + 1) % 24] + ' ' + LANDMARK_KINDS[i % 12]; }
export function questName(i) {
  return QUEST_VERBS[i % 12] + ' the ' + CARGO[(i * 5 + 2) % 12] + ' to ' + isleName((i * 11 + 4) % 24);
}
export function personName(i) { return NPC_A[i % 36] + ' the ' + NPC_JOBS[(i * 7 + 2) % 12]; }
export function vehicleName(i) { return VEHICLES[i % 12] + ' Mk.' + (1 + Math.floor(i / 12)); }
export function relicName(i) { return RELICS[i % 12] + ' of ' + ISLE_A[(i * 3 + 6) % 24]; }
export function faunaName(i) { return ISLE_A[(i * 5) % 24] + ' ' + FAUNA[i % 12]; }
export function hazardName(i) { return HAZARDS[i % 10] + ' ' + (1 + Math.floor(i / 10)); }

export const DECISIONS = [
  { key: '7', title: 'RACE THE FLOOD', body: 'Cart the causeway before it drowns', effect: '+120 pts · hull risk', color: '#ffcf4d' },
  { key: '8', title: 'SAIL THE NEW SEA', body: 'Launch the skiff over the drowned road', effect: '+80 pts · safe, slower', color: '#4dd8ff' },
  { key: '9', title: 'WAIT FOR EBB', body: 'Camp at the tide gate, mend the cart', effect: '+40 pts · hull restored', color: '#9dff70' },
];
