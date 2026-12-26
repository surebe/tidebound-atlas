// data.js — every named thing in the archipelago, with the system numbers
// the ledger shows. Breadth is real: 24 isles in the world, 6 landmarks on
// each (144), and every generated name below is unique over its full range
// (verified by a uniqueness check in the playtest notes).

export const ISLE_A = ['Amber','Brine','Cinder','Dune','Ember','Fen','Gull','Harbour','Ink','Juniper','Kelpie','Lantern','Marrow','Nettle','Opal','Pilgrim','Quill','Reed','Salt','Thistle','Umber','Velvet','Wicker','Yarrow'];
export const ISLE_B = ['Reach','Shoal','Crown','Hollow','Steps','Watch','Garden','Gate','Market','Spire','Ferry','Roost'];
export const LANDMARK_KINDS = ['Lighthouse','Tide Gate','Bell Tower','Windmill','Observatory','Harbour Crane','Shrine','Aqueduct','Signal Fire','Clock Arch','Salt Pan','Ferry Dock'];
export const QUEST_VERBS = ['Carry','Escort','Deliver','Recover','Chart','Light','Mend','Race','Ferry','Guard','Plant','Ring'];
export const CARGO = ['tide-seeds','storm glass','harbour mail','moon salt','bell rope','chart ink','lantern oil','pilgrim bread','reef maps','signal flags','copper keys','winter apples'];
export const NPC_A = ['Mara','Tomas','Ines','Ravi','Sef','Lina','Odo','Petra','Yusuf','Ana','Bram','Cleo','Dario','Elif','Fenn','Gaia','Hugo','Iris','Jonas','Kira','Lars','Mina','Nils','Ophelia','Pavel','Rhea','Sandro','Tessa','Umar','Vera','Wren','Xan','Yara','Zeno','Alba','Bodhi'];
export const NPC_JOBS = ['ferry keeper','tide reader','cartwright','lighthouse keeper','seed merchant','bell ringer','map maker','harbour master','reef pilot','millwright','lantern tender','salt farmer'];
export const VEHICLES = ['Causeway Cart','Reed Skiff','Tide Sailer','Mule Wagon','Lantern Raft','Storm Kite','Brass Tricycle','Harbour Launch','Sand Runner','Bell Barge','Cliff Glider','Salt Sled'];
export const VEHICLE_EPITHETS = ['of the Gold Road','of the Ebb','of the Storm Bell'];
export const RELICS = ['Drowned Crown','First Compass','Glass Anchor','Singing Shell','Iron Tide Chart','Moonlit Oar','Ember Lantern','Pilgrim Bell','Salt Crown','Storm Ledger','Reef Key','Aurora Lens'];
export const RELIC_EFFECTS = ['+20% race pts','reveals drowned roads','hull +30','tide waits 10s','charts every route','skiff speed +2','lights fog banks','gates ring for you','cargo never spoils','+15 pts per delivery','reefs deal no damage','night sails like noon'];
export const FAUNA = ['gull','heron','tide crab','marsh fox','lantern moth','reef turtle','harbour cat','dune hare','bell frog','kite hawk','salt goat','moon eel'];
export const FAUNA_HABITATS = ['harbour roofs','reed shallows','drowned causeways','marsh grass','lantern light','reef gardens','fish markets','dune scrub','tide pools','cliff thermals','salt pans','moonlit channels'];
export const HAZARDS = ['Flooded Causeway','Storm Surge','Reef Teeth','Sinking Sand','Broken Bridge','Fog Bank','Tide Race','Rockfall','Whirlpool','Night Squall'];
export const WEATHERS = ['Dawn Calm','Trade Wind','Sea Mist','Golden Hour','Storm Edge','Moon Tide','Rain Squall','Clear Noon','Amber Dusk','Aurora Night','Salt Haze','Festival Sun'];
export const TIDE_PATTERNS = ['Twin Peaks','Long Ebb','Sudden Flood','Slack Water','King Tide','Neap Drift','Storm Push','Moon Pull','Double Turn','Slow Rise','Fast Fall','Held Breath','Silver Surge','Dark Ebb','First Light','Last Light','Cross Current','Still Mirror'];
export const RIVAL_NAMES = ['Vera','Tomas','Ines','Ravi','Cleo','Bram'];

// 24 isles x 18 tide patterns x 12 weathers = 5,184 selectable worlds.
export const WORLD_CONFIGS = ISLE_A.length * TIDE_PATTERNS.length * WEATHERS.length;
export const BREADTH = {
  configs: WORLD_CONFIGS, isles: 24, landmarks: 144, quests: 96, people: 72,
  vehicles: 36, relics: 60, fauna: 48, hazards: 40, routes: 276, rivals: 6,
};
// 276 = every isle-to-isle journey (24*23/2) over the connected causeway net.

export function isleName(i) { return ISLE_A[i % 24] + ' ' + ISLE_B[(i * 5 + 3) % 12]; }
// 144 landmarks = 6 on each of the 24 isles; (isle, kind) pairs are unique.
export function landmarkName(i) {
  const isle = i % 24, tier = Math.floor(i / 24) % 6;
  return ISLE_A[isle] + ' ' + LANDMARK_KINDS[(isle + tier * 5) % 12];
}
export function landmarkKind(i) {
  const isle = i % 24, tier = Math.floor(i / 24) % 6;
  return LANDMARK_KINDS[(isle + tier * 5) % 12];
}
export function questName(i) {
  const tier = Math.floor(i / 24) % 4;
  return QUEST_VERBS[(i + tier * 3) % 12] + ' the ' + CARGO[(i * 5 + 2 + tier) % 12] + ' to ' + isleName((i * 11 + 4) % 24);
}
export function questStats(i) {
  const km = 2 + ((i * 7) % 17) + ((i * 3) % 10) / 10;
  return { pts: 80 + ((i * 37) % 9) * 20, km: km.toFixed(1), cargo: CARGO[(i * 5 + 2 + Math.floor(i / 24) % 4) % 12] };
}
// 72 people = 36 names x 2 callings each; the job shifts with the second
// round so no full name repeats.
export function personName(i) {
  const round = Math.floor(i / 36) % 2;
  return NPC_A[i % 36] + ' the ' + NPC_JOBS[(i * 7 + 2 + round * 5) % 12];
}
export function personStats(i) {
  return { isle: isleName((i * 7 + 1) % 24), gives: QUEST_VERBS[(i * 5) % 12].toLowerCase() + ' quests' };
}
// 36 vehicles = 12 hulls x 3 named builds, each with speed/hull/cargo.
export function vehicleName(i) {
  return VEHICLES[i % 12] + ' ' + VEHICLE_EPITHETS[Math.floor(i / 12) % 3];
}
export function vehicleStats(i) {
  return { speed: 3 + ((i * 5) % 8), hull: 40 + ((i * 13) % 7) * 10, cargo: 1 + ((i * 3) % 6) };
}
// 60 relics = 12 relic kinds kept on 5 different isles each, with effects.
export function relicName(i) { return RELICS[i % 12] + ' of ' + ISLE_A[(Math.floor(i / 12) * 5 + (i % 12)) % 24]; }
export function relicStats(i) { return { effect: RELIC_EFFECTS[i % 12], pts: 16 + (i % 5) * 4 }; }
export function faunaName(i) { const t = Math.floor(i / 24) % 2; return ISLE_A[(i * 5 + t * 7) % 24] + ' ' + FAUNA[(i + t * 5) % 12]; }
export function faunaStats(i) { return { habitat: FAUNA_HABITATS[(i + Math.floor(i / 24) % 2 * 5) % 12], seen: 3 + ((i * 7) % 40) }; }
export function hazardName(i) { return HAZARDS[i % 10] + ' at ' + ISLE_A[(Math.floor(i / 10) * 7 + (i % 10) * 2) % 24]; }
export function hazardStats(i) { return { danger: 1 + ((i * 3) % 5), hull: 4 + ((i * 7) % 5) * 4 }; }

export const DECISIONS = [
  { key: '7', title: 'RACE THE FLOOD', body: 'Cart the causeway before it drowns', effect: '+120 pts · hull risk', color: '#ffcf4d' },
  { key: '8', title: 'SAIL THE NEW SEA', body: 'Launch the skiff over the drowned road', effect: '+80 pts · safe, slower', color: '#4dd8ff' },
  { key: '9', title: 'WAIT FOR EBB', body: 'Camp at the tide gate, mend the cart', effect: '+40 pts · hull restored', color: '#9dff70' },
];
