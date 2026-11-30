const ArcadeStorage = {
  getHighScore(gameKey) {
    try {
      return parseInt(localStorage.getItem(`arcade_hs_${gameKey}`), 10) || 0;
    } catch (e) {
      return 0;
    }
  },
  setHighScore(gameKey, score) {
    try {
      const current = this.getHighScore(gameKey);
      if (score > current) {
        localStorage.setItem(`arcade_hs_${gameKey}`, score);
        return true;
      }
    } catch (e) {}
    return false;
  }
};
