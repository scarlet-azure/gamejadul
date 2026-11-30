const ArcadeShare = {
  shareScore(gameName, score, unit = 'poin') {
    const pageUrl = window.location.href;
    const shareText = `Rekor gue di ${gameName} tembus ${score} ${unit}! Berani adu skor? Main langsung tanpa download di GameJadul.id:`;

    if (navigator.share) {
      navigator.share({
        title: `${gameName} — Rekor Skor GameJadul.id`,
        text: shareText,
        url: pageUrl
      }).catch(() => {});
      return;
    }

    const fullMessage = `${shareText} ${pageUrl}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullMessage).then(() => {
        alert('Skor & link game berhasil disalin! Silakan paste di WhatsApp atau medsos untuk menantang temanmu.');
      }).catch(() => {
        prompt('Salin dan bagikan skormu:', fullMessage);
      });
    } else {
      prompt('Salin dan bagikan skormu:', fullMessage);
    }
  }
};
