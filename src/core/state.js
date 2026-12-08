// Estado global do jogo + salvamento local
const SAVE_KEY = 'darkscars_save_v2';

const defaults = () => ({
  maxHp: 100,
  hp: 100,
  maxMana: 100,
  mana: 100,
  hasWeapon: false,
  flags: {},
  deaths: 0,
  runs: 0,
  checkpoint: null,
});

export const State = {
  data: defaults(),

  reset() { this.data = defaults(); this.save(); },
  flag(name) { return !!this.data.flags[name]; },
  setFlag(name, v = true) { this.data.flags[name] = v; this.save(); },

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* noop */ }
  },
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) { this.data = Object.assign(defaults(), JSON.parse(raw)); return true; }
    } catch (e) { /* noop */ }
    return false;
  },
  hasSave() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
  },
  heal() { this.data.hp = this.data.maxHp; this.data.mana = this.data.maxMana; },
};
