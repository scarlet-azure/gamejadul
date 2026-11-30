const ArcadeShare = {
  shareScore(gameName, score, unit = 'points') {
    const pageUrl = window.location.href;
    const shareText = `I just scored ${score} ${unit} in ${gameName}! Can you beat my record? Play free right in your browser:`;

    // Gunakan Native Share Sheet di perangkat mobile/modern browser
    if (navigator.share) {
      navigator.share({
        title: `${gameName} — High Score`,
        text: shareText,
        url: pageUrl
      }).catch(() => {});
      return;
    }

    // Fallback untuk browser desktop: salin teks + URL ke clipboard
    const fullMessage = `${shareText} ${pageUrl}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullMessage).then(() => {
        alert('Score & link copied to clipboard! Paste it anywhere to challenge your friends.');
      }).catch(() => {
        prompt('Copy and share your score:', fullMessage);
      });
    } else {
      prompt('Copy and share your score:', fullMessage);
    }
  }
};
